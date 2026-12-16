---
title: Credit card fraud detection
summary: Compares six classifiers, each with three ways of handling the imbalance, on a dataset where only 0.17% of transactions are fraud.
order: 10
type: Machine learning
period: Fall 2025
context: COMP 4170 Data Mining, University of Manitoba
team: Team of 3
role: Model selection and experimentation
stack: [Python, scikit-learn, XGBoost, LightGBM, SMOTE]
highlight: Best F1 of 0.864 on 0.17% fraud
takeaway: Accuracy can hide a model that barely catches fraud. Precision and recall show what accuracy hides.
repo: https://github.com/satyambhanot/credit-card-fraud-detection
comparison:
  title: Which model catches fraud best?
  note: From the project's results/metrics.csv, averaged over 2 runs. Each model is shown with its best variant by F1. Precision, recall and F1 use the decision threshold that gave the best F1 on the test set, so they are optimistic; ROC AUC is not affected. The gaps between the top three models are too small to rank with 2 runs.
  display: value
  default: rf
  metrics:
    - { id: f1, label: F1, decimals: 3 }
    - { id: precision, label: Precision, decimals: 3 }
    - { id: recall, label: Recall, decimals: 3 }
    - { id: auc, label: ROC AUC, decimals: 3 }
  options:
    - { id: rf, label: Random forest, values: { f1: 0.864, precision: 0.935, recall: 0.804, auc: 0.949 } }
    - { id: xgb, label: XGBoost, values: { f1: 0.862, precision: 0.920, recall: 0.811, auc: 0.981 } }
    - { id: lgbm, label: LightGBM, values: { f1: 0.850, precision: 0.889, recall: 0.814, auc: 0.976 } }
    - { id: lr, label: Logistic regression, values: { f1: 0.767, precision: 0.807, recall: 0.733, auc: 0.966 } }
    - { id: dt, label: Decision tree, values: { f1: 0.757, precision: 0.768, recall: 0.747, auc: 0.873 } }
    - { id: knn, label: k-NN, values: { f1: 0.184, precision: 0.761, recall: 0.105, auc: 0.600 } }
---

## The problem

In the well-known European card dataset from the ULB Machine Learning Group, 492 of 284,807 transactions are fraud, 0.173%. A model that calls every transaction legitimate is right 99.8% of the time and catches nothing, so the question for this group project was how well standard classifiers find the rare fraud, and how much the way you handle the imbalance matters. The features are the time, the amount and 28 anonymized components from a PCA.

## What we built

- **A grid of experiments.** Six models (logistic regression, decision tree, random forest, k-NN, XGBoost and LightGBM), each in up to three variants: a baseline, SMOTE oversampling applied to the training set only, and class weights. k-NN has no class-weight option.
- **One evaluation per run.** A stratified 70/30 split with a different random seed for each of two runs, then precision, recall, F1 and ROC AUC on the test set, with the decision threshold searched between 0.10 and 0.90 for the best F1.
- **Charts and tables from the recorded runs.** Every run is in `results/metrics.csv`, and the averaged tables, bar charts, heatmaps and a radar chart of the top three models are regenerated from it.

## My part

I owned model selection and experimentation. The group was three people: one of my teammates built the pipeline architecture and its automation, and the other handled data preparation and visualization.

## Decisions that mattered

1. **Score with precision, recall, F1 and ROC AUC.** With 0.173% fraud, accuracy cannot tell a useful model from one that never flags anything.
2. **Resample only the training set.** SMOTE is applied to the training data and never to the test set, so the scores come from untouched transactions.
3. **Run each model several ways.** Treating the imbalance handling as a variable shows what it does for each model, from LightGBM's F1 rising from 0.38 to 0.85 to the decision tree's falling with SMOTE.
4. **Do not trust ROC AUC alone.** Logistic regression with class weights ranks second on ROC AUC (0.983) but has an F1 of only 0.367, because its precision is 0.233.

## Results

The three tree ensembles lead. Random forest, XGBoost and LightGBM reach an F1 of about 0.85 to 0.86 at their best, and XGBoost with SMOTE has the highest ROC AUC, 0.983. k-NN does worst: at baseline it catches about 10% of the fraud.

Handling the imbalance helps some models and hurts others. LightGBM's F1 goes from 0.377 at baseline to 0.850 with class weights and 0.830 with SMOTE. For the decision tree and logistic regression, SMOTE lowers F1, from 0.757 to 0.580 and from 0.767 to 0.562, because precision drops.

![Bar chart of F1 by model and imbalance strategy. Random forest and XGBoost are near 0.85 to 0.86 in every variant; LightGBM goes from 0.38 at baseline to 0.85 with class weights; k-NN is lowest at 0.18 and 0.11.](../images/fraud/bar_F1.png)

## Limits

The threshold is tuned on the test set, so precision, recall and F1 are optimistic. With only 2 runs, the gaps between the top models (F1 0.850 to 0.864) are too small to rank. The experiment runner uses the time and amount as they are, which may hurt the distance-based k-NN and logistic regression. And the data covers two days of European card transactions in 2013 with anonymized features, so the results may not carry over to other fraud data.
