if(s.status!=="VALIDATED")return done();
const pos=new Set(["easy","helpful","quick","good","excellent","clear"]);
const neg=new Set(["confusing","slow","rude","expensive","issue","bad","broken"]);
const neu=new Set(["okay","average"]);
const ambiguous=new Set(["not","never","no","hardly","sarcasm"]);
const themes=["setup","support","pricing","quality"];
const classified=s.records.map(x=>{
 const tokens=x.text.toLowerCase().match(/[a-z]+/g)||[];
 const p=tokens.some(t=>pos.has(t)),n=tokens.some(t=>neg.has(t)),u=tokens.some(t=>neu.has(t));
 const matches=themes.filter(t=>tokens.includes(t));
 let sentiment,reason=null;
 if(tokens.some(t=>ambiguous.has(t))){sentiment="UNCLASSIFIED";reason="AMBIGUOUS_LANGUAGE";}
 else if(p&&n){sentiment="MIXED";reason="MIXED_SENTIMENT";}
 else if(p)sentiment="POSITIVE";
 else if(n)sentiment="NEGATIVE";
 else if(u)sentiment="NEUTRAL";
 else {sentiment="UNCLASSIFIED";reason="NO_SENTIMENT_SIGNAL";}
 const theme=matches.length===1?matches[0].toUpperCase():matches.length>1?"MULTIPLE":"OTHER";
 if(!reason&&(matches.length!==1))reason="THEME_REVIEW";
 return {sentiment,theme,review:reason!==null};
});
s.classified=classified;s.status="CLASSIFIED";return done();
