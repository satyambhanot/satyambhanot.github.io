---
title: NBA win probability regression
summary: Can two shooting percentages explain which NBA teams win? A multiple linear regression on the 2018-19 season, using each team's three-point and field goal percentages to predict its win probability.
order: 12
type: Data
period: Fall 2023
context: STAT 3000, University of Manitoba
team: Solo
role: The whole analysis, from variable selection to the write-up
stack: [R, R Markdown, car]
highlight: Adjusted R² of 0.591 across 30 teams
repo: https://github.com/satyambhanot/nba-win-probability-regression
comparison:
  title: Which model explains win probability best?
  note: From the project's README. Each model predicts win probability for the 30 teams in the 2018-19 season. R² and adjusted R² are in-sample, so they describe how well the model fits this season, not how well it would predict the next one.
  display: value
  default: final
  metrics:
    - { id: adj, label: Adjusted R², decimals: 3 }
    - { id: r2, label: R², decimals: 3 }
  options:
    - { id: tp, label: Three-point % only, values: { adj: 0.336, r2: 0.359 } }
    - { id: fg, label: Field goal % only, values: { adj: 0.375, r2: 0.397 } }
    - { id: final, label: Both percentages, values: { adj: 0.591, r2: 0.619 } }
    - { id: full, label: Second-order model, values: { adj: 0.559, r2: 0.635 } }
---

## The question

Do shooting percentages tell you which teams win? This was the individual final project for STAT 3000 at the University of Manitoba. The goal was a careful regression workflow, from picking variables to checking assumptions, and not a forecasting model. The data is one row for each of the 30 NBA teams in the 2018-19 season, with win probability (games won over games played), three-point percentage and field goal percentage, from NBA.com stats.

## What I did

- **Fit three simple models.** Win probability on three-point percentage, on field goal percentage, and on both, and compared them.
- **Fit the full second-order model.** Both predictors plus their squares and their product, and F-tested whether any term matters.
- **Refined it.** The squared and interaction terms are almost perfectly collinear with the predictors (variance inflation factors above 2,400 in the full model), so I dropped the product, then the squared field goal percentage, the terms with the largest factors, and finally the squared three-point percentage, since no higher-order term was significant.
- **Compared and checked.** A partial F-test between the reduced and full models, then a residual plot and a normal quantile plot for the final model.

## Decisions that mattered

1. **Judge models by adjusted R², not R².** The full second-order model has the higher R² (0.635 against 0.619) but the lower adjusted R² (0.559 against 0.591), so the extra terms don't pay for themselves.
2. **Drop terms by collinearity, then test the drop.** The partial F-test finds no evidence that the dropped terms matter (p = 0.7845).
3. **Check the assumptions on the final model.** The residual plot and the normal quantile plot show mild departures from normality in the tails, which I report in the limits.

## Results

The final model is win probability = −3.497 + 0.0627 × three-point percentage + 0.0427 × field goal percentage. Together the two explain about 59% of the variation in win probability across the 30 teams (adjusted R² 0.591), and the pair fits better than either alone.

Holding field goal percentage fixed, one more percentage point of three-point shooting goes with about 6 percentage points more win probability (0.063). One more point of field goal percentage, holding three-point percentage fixed, goes with about 4 (0.043). Both predictors are significant (p = 0.000476 for three-point and 0.000203 for field goal percentage) and only weakly correlated (r = 0.22), so each adds information the other doesn't. The overall fit is F(2, 27) = 21.9, p < 0.00001, and a typical prediction is off by about 0.095 in win probability.

![Win probability plotted against three-point percentage and against field goal percentage for the 30 teams, each with a fitted line. Three-point percentage alone gives an R² of 0.359 and field goal percentage alone 0.397; Milwaukee and Detroit are labelled at the two ends.](../images/nba/winp-vs-predictors.png)

## Limits

There are only 30 teams from one season, and there is no hold-out data, so the fit and the R² values say how well the model describes this season, not how well it would predict the next one. The analysis shows association and not cause: shooting efficiency tracks winning, but it can't say that raising it would produce wins, since winning teams may simply get better shots. The quantile plot shows a few residuals off the line in the tails, so the normality assumption holds only roughly.

![Residuals against fitted values, and a normal quantile plot of the standardized residuals for the final model.](../images/nba/final-model-diagnostics.png)
