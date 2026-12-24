"""Offline editorial topic ranking using manually assigned synthetic scores."""
TOPICS = [
    ("workflow checklist", 5, 5, 2),
    ("error handling", 4, 4, 3),
    ("automation myths", 3, 3, 4),
    ("viral prediction", 5, 1, 1),
]
def prioritize(rows):
    seen=set(); ranked=[]; held=[]
    for name,relevance,evidence,effort in rows:
        if not isinstance(name,str) or not name.strip() or name in seen:
            raise ValueError("invalid or duplicate topic")
        seen.add(name)
        if not all(type(x) is int and 1<=x<=5 for x in (relevance,evidence,effort)):
            raise ValueError("score outside scale")
        if evidence<3:
            held.append(name)
        else:
            ranked.append((name,3*relevance+2*evidence-effort))
    return sorted(ranked,key=lambda t:(-t[1],t[0])),sorted(held)
if __name__=="__main__":
    ranked,held=prioritize(TOPICS)
    assert ranked==[("workflow checklist",23),("error handling",17),("automation myths",11)]
    assert held==["viral prediction"]
    try: prioritize(TOPICS+[TOPICS[0]])
    except ValueError: pass
    else: raise AssertionError("duplicate accepted")
    print("Ranked:",ranked)
    print("Held:",held)
    print("3 local assertions passed. No search volume estimate or live ranking prediction.")
