import re
import string

# Stopwords list tailored for hostel maintenance triage:
# Keeps critical negation and urgency keywords so sentiment, absence, and hazard are preserved.
RESERVED_KEYWORDS = {
    "no", "not", "without", "never", "cannot", "cant", "dont",
    "emergency", "urgent", "hazard", "fire", "smoke", "spark", "shock",
    "burst", "flood", "danger", "cut", "leaking", "broken", "dead"
}

BASE_STOPWORDS = {
    "a", "about", "above", "after", "again", "against", "all", "am", "an", "and",
    "any", "are", "aren't", "as", "at", "be", "because", "been", "before", "being",
    "below", "between", "both", "but", "by", "can", "could", "did", "do", "does",
    "doing", "down", "during", "each", "few", "for", "from", "further", "had", "has",
    "have", "having", "he", "her", "here", "hers", "herself", "him", "himself", "his",
    "how", "i", "if", "in", "into", "is", "isn't", "it", "it's", "its", "itself",
    "just", "me", "more", "most", "my", "myself", "of", "off", "on", "once", "only",
    "or", "other", "ought", "our", "ours", "ourselves", "out", "over", "own", "same",
    "she", "should", "so", "some", "such", "than", "that", "the", "their", "theirs",
    "them", "themselves", "then", "there", "these", "they", "this", "those", "through",
    "to", "too", "under", "until", "up", "very", "was", "we", "were", "what", "when",
    "where", "which", "while", "who", "whom", "why", "with", "would", "you", "your",
    "yours", "yourself", "yourselves"
}

# Filtered stopwords that do NOT remove critical triage signals
TRIAGE_STOPWORDS = {w for w in BASE_STOPWORDS if w not in RESERVED_KEYWORDS}

def clean_text(text: str) -> str:
    """
    Cleans and normalizes complaint text:
    1. Converts to lowercase.
    2. Removes punctuation while preserving internal hyphens if needed.
    3. Normalizes whitespace.
    4. Filters non-informative stopwords while retaining negation & urgency terms.
    """
    if not isinstance(text, str):
        return ""
    
    # 1. Lowercase
    text = text.lower()
    
    # 2. Normalize common abbreviations
    text = re.sub(r"\bwi-fi\b|\bwifi\b", "wifi", text)
    text = re.sub(r"\bac\b", "air_conditioner", text)
    text = re.sub(r"\bmcb\b", "circuit_breaker", text)
    text = re.sub(r"\blan\b", "lan_cable", text)
    
    # 3. Remove punctuation and special characters
    text = re.sub(f"[{re.escape(string.punctuation)}]", " ", text)
    
    # 4. Tokenize and filter stopwords
    tokens = text.split()
    filtered_tokens = [tok for tok in tokens if tok not in TRIAGE_STOPWORDS and len(tok) > 1]
    
    return " ".join(filtered_tokens)

if __name__ == "__main__":
    sample = "Emergency: There is NO water in the 2nd floor bathroom since morning!!"
    print("Raw:   ", sample)
    print("Cleaned:", clean_text(sample))
