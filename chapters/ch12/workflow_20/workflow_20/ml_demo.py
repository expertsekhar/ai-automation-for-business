"""Optional synthetic classification demonstration, NOT a production model."""
import json,math,random
import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import confusion_matrix,roc_auc_score,brier_score_loss
rng=random.Random(1701)
rows=[]
for i in range(1000):
    software=rng.randrange(2)
    target_size=rng.randrange(2)
    covered_region=rng.randrange(2)
    demo=rng.randrange(2)
    recent=rng.randrange(2)
    x=[software,target_size,covered_region,demo,recent]
    # Artificial data-generating rule; no actual customer or activity records.
    z=-2.8+0.7*software+0.5*target_size+0.3*covered_region+1.6*demo+0.9*recent
    y=int(rng.random()<1/(1+math.exp(-z)))
    rows.append((f"SYN-{i:04}",x,y))
train,test=rows[:800],rows[800:] # synthetic generation order, held-out accounts
assert not {r[0] for r in train}&{r[0] for r in test}
X=np.array([r[1] for r in train]);Y=np.array([r[2] for r in train])
XT=np.array([r[1] for r in test]);YT=np.array([r[2] for r in test])
model=LogisticRegression(random_state=1701,max_iter=1000).fit(X,Y)
prob=model.predict_proba(XT)[:,1];pred=(prob>=.5).astype(int)
tn,fp,fn,tp=confusion_matrix(YT,pred,labels=[0,1]).ravel()
report={"synthetic_only":True,"train":len(train),"test":len(test),"features":["software","target_size","covered_region","demo","recent"],
 "positive_test":int(YT.sum()),"threshold":0.5,"tn":int(tn),"fp":int(fp),"fn":int(fn),"tp":int(tp),
 "auc":round(float(roc_auc_score(YT,prob)),4),"brier":round(float(brier_score_loss(YT,prob)),4),
 "precision":round(float(tp/(tp+fp)),4) if tp+fp else None,"recall":round(float(tp/(tp+fn)),4) if tp+fn else None}
assert tn+fp+fn+tp==len(test) and np.all((prob>=0)&(prob<=1))
print(json.dumps(report,indent=2))
