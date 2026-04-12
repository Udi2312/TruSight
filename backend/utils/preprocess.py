"""
preprocess.py - Text Preprocessing Utilities
=============================================
Handles all text cleaning before feeding into the ML model.
Self-contained: no NLTK download required.
"""

import re
import string

# Bundled English stopwords — no internet / nltk.download() needed
STOPWORDS = {
    "i","me","my","myself","we","our","ours","ourselves","you","your","yours",
    "yourself","yourselves","he","him","his","himself","she","her","hers",
    "herself","it","its","itself","they","them","their","theirs","themselves",
    "what","which","who","whom","this","that","these","those","am","is","are",
    "was","were","be","been","being","have","has","had","having","do","does",
    "did","doing","a","an","the","and","but","if","or","because","as","until",
    "while","of","at","by","for","with","about","against","between","into",
    "through","during","before","after","above","below","to","from","up","down",
    "in","out","on","off","over","under","again","further","then","once","here",
    "there","when","where","why","how","all","both","each","few","more","most",
    "other","some","such","no","nor","not","only","own","same","so","than",
    "too","very","s","t","can","will","just","don","should","now","d","ll","m",
    "o","re","ve","y","ain","aren","couldn","didn","doesn","hadn","hasn",
    "haven","isn","ma","mightn","mustn","needn","shan","shouldn","wasn",
    "weren","won","wouldn","said","also","would","could","may","might","shall",
    "us","get","got","new","one","two","like","make","go","going","come","say",
    "know","think","see","look","want","give","use","find","tell","ask","seem",
    "feel","try","leave","call","keep","let","begin","show","hear","play",
    "run","move","live","believe","hold","bring","happen","write","provide",
    "sit","stand","lose","pay","meet","include","continue","set","learn",
    "change","lead","understand","watch","follow","stop","create","speak",
    "read","spend","grow","open","walk","win","offer","remember","love",
    "consider","appear","buy","wait","serve","die","send","expect","build",
    "stay","fall","cut","reach","kill","remain","suggest","raise","pass",
    "sell","require","report","decide","pull","break","add","help","start",
    "turn","place","end","work","need","take","hand","part","case","week",
    "number","night","point","home","water","room","area","money","story",
    "fact","month","lot","right","study","book","eye","job","word","business",
    "issue","side","kind","four","head","far","black","long","house","yes",
    "since","without","three","state","never","become","high","really",
    "something","another","much","family","student","great","big","group",
    "country","every","near","food","city","small","today","together",
    "however","next","social","around","yet","many","possible","few",
}


def clean_text(text: str) -> str:
    """
    Full preprocessing pipeline for a raw news text.

    Steps:
        1. Lowercase all characters
        2. Remove URLs
        3. Remove punctuation
        4. Remove digits/numbers
        5. Tokenize (whitespace split)
        6. Remove stopwords and short tokens
        7. Rejoin into a single cleaned string

    Args:
        text (str): Raw input news article or headline.

    Returns:
        str: Cleaned and preprocessed text.
    """
    if not isinstance(text, str) or not text.strip():
        return ""

    # Step 1: Lowercase
    text = text.lower()

    # Step 2: Remove URLs
    text = re.sub(r"http\S+|www\S+", "", text)

    # Step 3: Remove punctuation
    text = text.translate(str.maketrans("", "", string.punctuation))

    # Step 4: Remove digits
    text = re.sub(r"\d+", "", text)

    # Step 5: Tokenize
    tokens = text.split()

    # Step 6: Remove stopwords and short tokens (< 3 chars)
    tokens = [t for t in tokens if t not in STOPWORDS and len(t) > 2]

    # Step 7: Rejoin
    return " ".join(tokens)