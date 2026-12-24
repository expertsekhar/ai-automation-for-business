"""Tiny synthetic supervised NLP example, independent of the rule-based n8n lab."""
from sklearn.pipeline import make_pipeline
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import confusion_matrix, classification_report, accuracy_score, f1_score
import sklearn
TRAIN = {
    "POSITIVE": ["setup was easy","helpful support team","quick response","excellent documentation","good quality","clear instructions","easy onboarding","support was excellent","really helpful guide","quick and clear"],
    "NEGATIVE": ["setup was confusing","slow support response","rude service","expensive pricing","quality issue","bad documentation","broken workflow","confusing instructions","very slow onboarding","support was bad"],
    "NEUTRAL": ["pricing was okay","average quality","service was okay","standard response","average setup","documentation is average","normal onboarding","okay instructions","typical service","standard plan"],
}
TEST = {
    "POSITIVE": ["clear setup instructions","excellent support response","easy guide","quality was good","quick helpful onboarding"],
    "NEGATIVE": ["slow and confusing setup","bad support team","pricing too expensive","broken documentation link","not helpful support"],
    "NEUTRAL": ["okay service quality","standard setup plan","average response","typical onboarding process","pricing is standard"],
}
def flatten(groups):
    return [(text,label) for label,items in groups.items() for text in items]
if __name__=="__main__":
    train,test=flatten(TRAIN),flatten(TEST)
    assert len(train)==30 and len(test)==15
    assert not (set(t for t,_ in train)&set(t for t,_ in test))
    labels=["NEGATIVE","NEUTRAL","POSITIVE"]
    x,y=zip(*train); xt,yt=zip(*test)
    model=make_pipeline(TfidfVectorizer(ngram_range=(1,2)),LogisticRegression(max_iter=1000,random_state=7))
    model.fit(x,y)
    pred=model.predict(xt)
    assert len(pred)==len(yt)
    print("scikit-learn",sklearn.__version__)
    print("Train",len(train),"Held-out",len(test),"Labels",labels)
    print("Confusion matrix rows actual, columns predicted:")
    print(confusion_matrix(yt,pred,labels=labels))
    print(classification_report(yt,pred,labels=labels,digits=3,zero_division=0))
    print("Accuracy",round(accuracy_score(yt,pred),4),"Macro F1",round(f1_score(yt,pred,average="macro"),4))
    for text,actual,result in zip(xt,yt,pred):
        if actual!=result:print("Error:",text,"actual",actual,"predicted",result)
    print("Synthetic toy experiment; no representative performance claim. No live model API.")
