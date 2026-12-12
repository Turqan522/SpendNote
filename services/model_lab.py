"""Offline evaluation, not a deployed model. Use consented, anonymized CSV datasets.
classification CSV: text,category,group (merchant/duplicate cluster)
forecast CSV: date,amount (daily recorded variable spending; explicit zeros, no missing dates)
No personal data leaves the machine. Prints aggregate metrics only.
"""
import argparse
import json
import numpy as np
import pandas as pd
from sklearn.dummy import DummyClassifier
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import f1_score, mean_absolute_error
from sklearn.model_selection import GroupShuffleSplit
from sklearn.pipeline import make_pipeline

def classify(path):
    df=pd.read_csv(path).dropna(subset=["text","category","group"])
    if len(df)<30 or df.group.nunique()<5 or df.category.nunique()<2:
        raise ValueError("Need at least 30 labeled records, 5 groups and 2 categories")
    tr,te=next(GroupShuffleSplit(n_splits=1,test_size=.25,random_state=42).split(df,groups=df.group))
    train,test=df.iloc[tr],df.iloc[te]
    if train.category.nunique()<2:
        raise ValueError("Training split lacks classes")
    # The held-out groups reduce leakage from repeated merchants.
    model=make_pipeline(TfidfVectorizer(analyzer="char_wb",ngram_range=(2,5),min_df=1,max_features=30000),LogisticRegression(max_iter=1000,class_weight="balanced"))
    model.fit(train.text,train.category)
    dummy=DummyClassifier(strategy="most_frequent").fit(np.zeros((len(train),1)),train.category)
    labels=sorted(df.category.unique())
    pred=model.predict(test.text)
    return {"train_n":len(train),"test_n":len(test),"unseen_test_classes":sorted(set(test.category)-set(train.category)),"macro_f1":float(f1_score(test.category,pred,labels=labels,average="macro",zero_division=0)),"majority_macro_f1":float(f1_score(test.category,dummy.predict(np.zeros((len(test),1))),labels=labels,average="macro",zero_division=0)),"note":"Single held-out grouped split; not production accuracy."}

def forecast(path):
    df=pd.read_csv(path)
    df["date"]=pd.to_datetime(df.date,errors="raise")
    df["amount"]=pd.to_numeric(df.amount,errors="raise")
    df=df.sort_values("date")
    if len(df)<60 or df.date.duplicated().any() or not np.isfinite(df.amount).all() or (df.amount<0).any() or not (df.date.diff().dropna()==pd.Timedelta(days=1)).all():
        raise ValueError("Need 60+ consecutive, unique daily totals with explicit zeros")
    y=df.amount.to_numpy()
    wd=df.date.dt.dayofweek.to_numpy()
    actual=[]; mean=[]; weekday=[]
    # Walk-forward, one-day predictions without future leakage.
    for i in range(max(30,len(df)-90),len(df)):
        a=max(0,i-60);hist=y[a:i];same=hist[wd[a:i]==wd[i]]
        actual.append(y[i]);mean.append(hist.mean());weekday.append(same.mean() if len(same)>=3 else hist.mean())
    def metric(pred):
        den=np.abs(actual).sum()
        return {"mae":float(mean_absolute_error(actual,pred)),"wape":float(100*np.abs(np.asarray(actual)-pred).sum()/den) if den else None}
    return {"n":len(actual),"rolling_mean":metric(mean),"weekday_mean":metric(weekday),"note":"One-day rolling baseline; does not validate the full month-end bootstrap."}
if __name__=="__main__":
    p=argparse.ArgumentParser()
    p.add_argument("task",choices=["classification","forecast"])
    p.add_argument("csv")
    a=p.parse_args()
    print(json.dumps(classify(a.csv) if a.task=="classification" else forecast(a.csv),indent=2))
