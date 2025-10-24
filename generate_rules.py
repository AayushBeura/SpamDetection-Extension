import pandas as pd
from mlxtend.preprocessing import TransactionEncoder
from mlxtend.frequent_patterns import apriori, association_rules
import json, re

def preprocess(text):
    text = text.lower()
    text = re.sub(r'[^a-z\s]', '', text)
    words = [w for w in text.split() if len(w) > 3]
    stopwords = {'the', 'is', 'at', 'which', 'on', 'a', 'an', 'and', 'or', 'to', 'in'}
    return [w for w in words if w not in stopwords]

# Load dataset (this is a placeholder - in practice you would load your spam dataset)
# df = pd.read_csv('enron_spam_data.csv')

# For demonstration purposes, creating a sample dataset
sample_data = [
    "Congratulations you have won a prize claim now",
    "Meeting scheduled for tomorrow at office",
    "Free money available immediately claim yours",
    "Project deadline extended to next week",
    "Win big prize now only today special offer",
    "Lunch meeting with team at noon",
    "Urgent you have won lottery contact now",
    "Quarterly report review scheduled",
    "Free gift card available claim now",
    "Status update on current project"
]

# For demo purposes we'll create a sample dataframe
df = pd.DataFrame({
    'Message': sample_data,
    'Spam/Ham': ['spam', 'ham', 'spam', 'ham', 'spam', 'ham', 'spam', 'ham', 'spam', 'ham']
})

# Process spam emails only for association rule mining
transactions = df[df['Spam/Ham'] == 'spam']['Message'].apply(preprocess).tolist()

# Encode transactions
te = TransactionEncoder()
te_array = te.fit_transform(transactions)
df_encoded = pd.DataFrame(te_array, columns=te.columns_)

# Generate frequent itemsets
frequent_itemsets = apriori(df_encoded, min_support=0.15, use_colnames=True)

# Generate association rules
rules = association_rules(frequent_itemsets, metric="confidence", min_threshold=0.7)

# Format and export rules
rules_export = [{
    "antecedent": list(row['antecedents']),
    "support": float(row['support']),
    "confidence": float(row['confidence']),
    "spam_ham_ratio": 10.0  # Placeholder value for spam/ham ratio
} for _, row in rules.iterrows()]

# Save to JSON
with open('spam-rules.json', 'w') as f:
    json.dump(rules_export, f, indent=2)

print(f"Generated {len(rules_export)} spam detection rules")
print("Rules saved to spam-rules.json")