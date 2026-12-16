---
title: Ember Alert
summary: Predicts whether an Alberta wildfire will grow past 40 ha using only what is known at first assessment. It starts from 27,828 historical fires, with columns recorded later removed to prevent data leakage.
order: 5
type: Machine learning
period: Oct 2026 to now
context: ENSF 611 Machine Learning for Software Engineers, University of Calgary
team: Team of 5
role: Features and leakage checks, splits, evaluation metrics, CI, and report assembly
stack: [Python, scikit-learn, pandas, Jupyter]
highlight: 87.1% of large fires found in the top 10% of alerts
repo: https://github.com/satyambhanot/EmberAlert
comparison:
  title: Which model finds the most large fires?
  note: Test results from the project's results/test_metrics.csv. The test set has 5,566 fires, 186 of them large. A 10% alert budget flags the 557 highest-scoring fires, and a 5% budget the top 278. The 95% intervals of the top models overlap almost completely, and Gradient boosting was picked using the test set, so read the top four as similar.
  display: value
  default: gb
  metrics:
    - { id: r10, label: Recall at a 10% alert budget, decimals: 1, suffix: "%" }
    - { id: r5, label: Recall at a 5% alert budget, decimals: 1, suffix: "%" }
    - { id: ap, label: Average precision, decimals: 3 }
    - { id: auc, label: ROC AUC, decimals: 3 }
  options:
    - { id: dummy, label: Dummy baseline, values: { r10: 8.6, r5: 4.8, ap: 0.033, auc: 0.5 } }
    - { id: size, label: Fire size only, values: { r10: 74.7, r5: 57.0, ap: 0.444, auc: 0.926 } }
    - { id: lsvc, label: Linear SVC, values: { r10: 86.0, r5: 69.9, ap: 0.601, auc: 0.964 } }
    - { id: logreg, label: Logistic regression, values: { r10: 86.6, r5: 70.4, ap: 0.599, auc: 0.964 } }
    - { id: gb, label: Gradient boosting, values: { r10: 87.1, r5: 68.8, ap: 0.610, auc: 0.967 } }
    - { id: knn, label: k-NN, values: { r10: 83.3, r5: 67.7, ap: 0.568, auc: 0.935 } }
    - { id: rf, label: Random forest, values: { r10: 86.6, r5: 68.8, ap: 0.581, auc: 0.963 } }
    - { id: svc, label: RBF SVC, values: { r10: 85.5, r5: 68.8, ap: 0.604, auc: 0.964 } }
---

## The problem

When Alberta Wildfire first assesses a new fire, someone has to decide how much to send. Most fires stay small. Of the 27,828 fires in the province's open data from 2006 to 2025, 932 (3.3%) ended in size class D or E, over 40 ha, and those fires burned 99.7% of the area. The project's client is Alberta Wildfire's duty officers, and the question is whether, using only what is known at the initial assessment, we can tell which fires will become large so heavy resources can be committed early.

## What we built

- **A feature set that leaves out the future.** The dataset has 50 columns, and many are filled in after the fact: suppression actions, arrival dates, the final size itself. We dropped 24 columns that leak the outcome and 9 more we don't use, which leaves 18 features: 9 categorical and 9 numeric.
- **Eight models on one pipeline.** A dummy baseline and a logistic regression that sees only fire size, two linear models (logistic regression and a linear SVC), and four non-linear ones (random forest, gradient boosting, an RBF SVC and k-NN). Each is tuned by 5-fold cross-validation on the training set, and imputation runs inside the pipeline so every fold learns it from its own training rows only.
- **Metrics for an alert budget.** Besides average precision, we measure recall at a fixed budget: rank the test fires by score, flag the top 10%, and count the share of all large fires among them. Bootstrap intervals show how uncertain each figure is.
- **Checks around the models.** A chronological split, permutation importance, pytest tests and CI.

## My part

I owned the data foundation: the feature set and leakage columns, the splits, the exploratory analysis, the `cause_group` audit, the chronological split, the model contracts and registry, the alert-budget metrics and bootstrap intervals, and the baseline and logistic regression models. I also set up the notebook structure, CI and submission packaging, wrote the report's data, kernel and distance, and deviations and limitations sections along with the final text of the pipeline section, assembled the report, wrote the final video script and built the slide deck. My teammates built the tuning and the runner, the tree models, k-NN and the SVC checks, and the first versions of the linear models.

## Decisions that mattered

1. **Use only what is known at first assessment.** The model is meant to run at the initial assessment, so anything recorded later is out, even when it would raise the score.
2. **Audit a suspicious column before keeping or dropping it.** 67 fires are labelled "Under Investigation", and 27% of them became large against 3.3% overall, so the `cause_group` feature might leak the outcome. We scored the models with it, without it, and with that label as its own category. Removing it changed out-of-fold average precision by 0.000 (logistic regression) and 0.003 (gradient boosting), under our 0.01 rule, so it came out.
3. **Keep the test set for the end.** The stratified 80/20 split gives 22,262 training fires (746 large) and 5,566 test fires (186 large). All tuning uses cross-validation on the training set, and the test set is used once, for the final scores.
4. **Check a second split.** Big fire seasons cluster in time, so a random split can put the same season in both sets. We also trained on 2006 to 2021 and tested on 2022 to 2025.

## Results

On the 20% test set, Gradient boosting has the highest average precision, 0.610, against 0.444 for a model that sees only fire size. If crews follow up the 10% of fires with the highest scores, it finds 87.1% of the large fires (95% interval 82.0% to 91.6%), against 74.7% for fire size alone. At that budget it gives about 2.4 false alarms per large fire.

The top four models are within 0.011 of each other in average precision, and we picked Gradient boosting using the test set, so we treat them as similar.

![Recall of large fires as the share of fires flagged grows to 30%, for all eight models. The six full models sit close together and well above the fire-size baseline, with vertical lines at the 5% and 10% budgets.](../images/emberalert/recall_vs_budget.png)

The chronological split changes the order but not the conclusion. Every model except the baselines still finds at least 80% of the large fires in the top 10% (0.807 to 0.830). The linear SVC, the RBF SVC and logistic regression lead with test average precision of 0.733 to 0.735, and Gradient boosting falls to 0.687. Later fires are 6.2% large against 3.3% in the random split, so average precision isn't comparable between the two splits, only the order and the recall are.

## Limits

The test set has 186 large fires, so each recall estimate is uncertain by several points, and the differences between the top models are smaller than that. One feature carries most of the signal: permutation importance puts the log of the assessed fire size far ahead of everything else (an average-precision drop of 0.32 against at most 0.12 for the rest), and size alone already gives a recall of 0.747 at a 10% budget. The models add about 0.12 to that, and we don't know how consistently crews record the assessed size.

![Permutation importance of the ten most important features for Gradient boosting on the test set. The log of the assessed fire size has an average-precision drop of 0.32; spread rate is next at about 0.12.](../images/emberalert/permutation_importance.png)

We fixed the 10% budget from the proposal and did not compare others, and we have no cost figures for a missed fire or a wasted call-out, so the best trade-off is for Alberta Wildfire to choose. The data cover one province from 2006 to 2025. The model estimates risk from past associations and does not show that an alert stops a fire from growing, so it would need checking on new seasons before any real use.
