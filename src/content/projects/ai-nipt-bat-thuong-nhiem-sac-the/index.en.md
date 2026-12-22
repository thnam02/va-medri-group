---
title: Artificial Intelligence for Individualised Probability Estimation of Fetal Chromosomal Abnormalities Following High-Risk NIPT
summary: This project develops and calibrates a model that combines laboratory and clinical data to estimate the probability that diagnostic testing will confirm a fetal chromosomal abnormality in an individual pregnancy after a high-risk NIPT result. The aim is to inform prenatal counselling and diagnosis.
coverAlt: NIPT study overview showing trisomy confirmation, model development and internal validation, the prediction prototype and its intended use.
coverCaption: 'Figure 1. Study design for estimating the probability of trisomy confirmation after a high-risk NIPT result. The curves and individual pregnancy estimates are illustrative.'
---

**Research Areas:** AI in Prenatal Screening · Medical Genetics · Precision Medicine

## Project Overview

This project aims to develop and calibrate an artificial intelligence model for individualised probability estimation of confirmed fetal chromosomal abnormalities following high-risk non-invasive prenatal testing (NIPT), providing additional scientific evidence to inform prenatal counselling and diagnosis.

The study focuses on the three abnormalities most often targeted by prenatal screening: trisomy 21 (Down syndrome), trisomy 18 (Edwards syndrome) and trisomy 13 (Patau syndrome). Rather than stopping at a "high-risk" label, the model estimates a specific probability for each pregnancy: the chance that an amniotic-fluid karyotype will confirm the trisomy reported by NIPT.

This is an institutional-level retrospective cohort study. It plans to use prenatal diagnosis records from 2021 to 2025 at the National Hospital of Obstetrics and Gynecology in Hanoi, with analysis carried out at Hanoi Medical University. The project is in its preparatory phase, and no model performance results are available yet.

## Research Background

Non-invasive prenatal testing has significantly advanced prenatal screening for fetal chromosomal abnormalities. However, a high-risk NIPT result does not constitute a definitive diagnosis.

The probability of diagnostic confirmation may vary across individual pregnancies depending on maternal characteristics, obstetric history and laboratory parameters. Integrating these sources of information through artificial intelligence and data-driven methodologies offers opportunities to improve individualised risk assessment and inform prenatal counselling.

### NIPT is a screening test, not a diagnostic test

NIPT analyses cell-free DNA in maternal blood, a small part of which comes from the placenta. A meta-analysis published in 2017 found that the test detects about 99.7% of trisomy 21 cases in singleton pregnancies, with a false-positive rate of about 0.04% [1]. Even so, a high-risk result still needs to be confirmed by diagnostic testing of a fetal sample, usually an amniotic-fluid karyotype.

Sensitivity and specificity describe how well a test performs. After a high-risk result, pregnant women and their doctors need the answer to a different question: how likely is it that the fetus is actually affected? This quantity is the positive predictive value, and it varies widely by type of abnormality. In a study of 146,958 pregnancies in China [2], NIPT-positive cases were confirmed as follows:

<table>
  <thead>
    <tr>
      <th scope="col">Abnormality reported by NIPT</th>
      <th scope="col" style="text-align: right">Confirmed / positive cases</th>
      <th scope="col" style="text-align: right">Proportion confirmed</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th scope="row">Trisomy 21</th>
      <td style="text-align: right">720 / 781</td>
      <td style="text-align: right">92.2%</td>
    </tr>
    <tr>
      <th scope="row">Trisomy 18</th>
      <td style="text-align: right">167 / 218</td>
      <td style="text-align: right">76.6%</td>
    </tr>
    <tr>
      <th scope="row">Trisomy 13</th>
      <td style="text-align: right">22 / 67</td>
      <td style="text-align: right">32.8%</td>
    </tr>
  </tbody>
</table>

The same "high-risk" label therefore means very different things for the three trisomies. These figures are also group averages, not the probability for an individual pregnancy.

### A Z-score is not a probability

A Z-score shows how far the signal from a chromosome deviates from the reference distribution of the test. It does not directly give the probability that the fetus has a trisomy. Its interpretation also depends on the testing method, the fetal fraction of the sample and the characteristics of the pregnancy.

Several tools already convert Z-scores into probabilities, including NIPTRIC [3] and Z-score-based post-test risk [4]. However, their transferability to, and recalibration in, Southeast Asian populations have not been fully evaluated. In the literature reviewed by the team, no study in Vietnam has developed an individualised probability model for Vietnamese women with a high-risk NIPT result and assessed its calibration.

### Why calibration is central

Calibration is the agreement between the probabilities a model gives and what happens in practice. A model can rank pregnancies correctly by risk and still get the numbers wrong, for example by predicting 60% when the true rate is only 35%. When the number is used in a conversation with a pregnant woman, that error can mislead and affect decisions [5].

These decisions matter. Amniocentesis is an invasive procedure. A 2019 meta-analysis estimated the procedure-related risk of miscarriage at about 0.3%, and lower when compared with women at a similar level of risk [6]. A clear and tested probability would give doctors and families a firmer basis for discussion.

## Research Question

For a woman with a singleton pregnancy and a high-risk NIPT result for trisomy 21, 18 or 13, can the probability that an amniotic-fluid karyotype will confirm that abnormality be estimated from information available before the procedure, and how closely does that probability match what is observed?

## Research Objectives

- Develop predictive models for individualised probability estimation of confirmed fetal trisomy 21, 18 and 13 following high-risk NIPT.
- Evaluate and compare machine learning approaches and statistical models.
- Calibrate and validate predictive models to improve the reliability of probability estimates.
- Develop a prototype risk assessment application for research purposes.

## Methodology

The study adopts a retrospective cohort design, integrating NIPT laboratory parameters, maternal clinical characteristics and diagnostic chromosomal testing results obtained from amniotic fluid samples.

Machine learning approaches and statistical models are systematically developed, benchmarked and evaluated, with particular emphasis on discrimination, probability calibration and model robustness. The study also prioritises interpretability, transparency, reproducibility and biomedical research ethics.

### Participants and sample size

The study plans to include all eligible records from January 2021 to December 2025. Records are selected by NIPT result, not by diagnostic outcome.

- **Inclusion criteria:** singleton pregnancy; high-risk NIPT result for trisomy 21, 18 or 13; a report with numerical Z-score and fetal fraction; an amniotic-fluid karyotype.
- **Excluded from the main analysis:** multiple pregnancy, vanishing twin or molar pregnancy; more than one chromosome above the threshold; mosaic karyotype; maternal history of organ transplantation, recent blood transfusion, active cancer or a known chromosomal abnormality.
- **Sample size:** a target of at least 500 cases. This follows the method of Riley and colleagues for prediction models [7], which gave 494 under the planning assumptions.

### Data used

<table>
  <thead>
    <tr>
      <th scope="col">Information group</th>
      <th scope="col">Content</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th scope="row">NIPT signal (required)</th>
      <td>Reported trisomy, Z-score, fetal fraction</td>
    </tr>
    <tr>
      <th scope="row">Maternal and pregnancy characteristics</th>
      <td>Maternal age, obstetric history, BMI and weight, gestational age at blood draw, mode of conception, indication for and number of NIPT tests</td>
    </tr>
    <tr>
      <th scope="row">Ultrasound before the procedure</th>
      <td>Nuchal translucency, major structural anomalies, soft markers of aneuploidy</td>
    </tr>
    <tr>
      <th scope="row">Outcome and data quality</th>
      <td>Amniotic-fluid karyotype, whether and when a procedure took place, reasons for missing confirmation</td>
    </tr>
  </tbody>
</table>

The model uses only information available before the diagnostic procedure. The karyotype is stored separately as the outcome and is never used as a predictor.

### Models compared

Four levels of model, from simple to complex, are compared in the same group of pregnancies using the same validation procedure. The team does not assume in advance that a more complex algorithm will perform better.

<table>
  <thead>
    <tr>
      <th scope="col">Level</th>
      <th scope="col">Model</th>
      <th scope="col">Role</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th scope="row">0</th>
      <td>Z-score bands from the literature</td>
      <td>Reference</td>
    </tr>
    <tr>
      <th scope="row">1</th>
      <td>Minimal logistic regression with Z-score, fetal fraction and trisomy type</td>
      <td>Compact, easy to apply</td>
    </tr>
    <tr>
      <th scope="row">2</th>
      <td>Penalised logistic regression with added clinical and ultrasound information; the effect of the Z-score may be curved and may differ between the three trisomies</td>
      <td>Full statistical model</td>
    </tr>
    <tr>
      <th scope="row">3</th>
      <td>Random forest and gradient boosting</td>
      <td>Machine learning</td>
    </tr>
  </tbody>
</table>

### Calibration, validation and model selection

Models are validated internally by bootstrapping with at least 500 resamples. Every resample repeats the whole process, from handling missing data to tuning and calibration, so that reported performance is not overly optimistic.

- **Calibration comes first:** calibration plot, calibration intercept and slope, and the integrated calibration index (ICI).
- **Overall accuracy and discrimination follow:** Brier score and area under the ROC curve (AUC), with 95% confidence intervals.
- **Separate reporting** for each trisomy alongside the results for the whole sample.
- **When models perform similarly,** the more stable and reproducible model is preferred.

### Missing data and verification bias

Records without a Z-score or fetal fraction are not included in the main analysis. For other variables, missing values are handled by multiple imputation (at least 20 datasets) and compared with an analysis of complete records only.

Not every woman with a high-risk NIPT result has amniocentesis. Those without a confirmed outcome will be described and compared separately. They are not treated as negative and are not used to develop the model. The team has identified this source of bias in advance and will address it when interpreting the results.

### Transparency and reproducibility

The analysis plan is locked before the data are accessed. The study will be reported according to TRIPOD+AI [8], with a self-assessment of risk of bias using PROBAST+AI [9]. Analysis is carried out in R. Code, software versions and the data dictionary are kept, and another team member independently reruns the analysis to check the results.

## Web Application Prototype

The selected model will be locked and built into a prototype web application in R Shiny. Users enter the trisomy reported by NIPT, the Z-score, the fetal fraction and any available clinical and ultrasound information. The application returns the probability of confirmation, together with the model version and its limits of use.

The application checks units and value ranges before calculating. It returns no result if a required NIPT signal is missing or if the case falls outside the evaluated scope. If other information is missing, it states clearly that values have been imputed and does not assume they are normal.

## Ethics and Data Protection

- The study uses existing records only. It takes no additional samples, does not contact the women concerned and does not intervene in diagnosis, treatment or pregnancy decisions.
- Data extraction begins only after approval by the biomedical research ethics committee of Hanoi Medical University and permission from the hospital.
- Data are coded and stripped of identifying information before analysis, and access is limited by role.
- Results are published in aggregate form only. No personal data are placed on the web application.
- The team has no conflict of interest with NIPT providers.

## Planned Timeline

The project runs for 12 months, from November 2026 to November 2027, in four phases of about three months each:

1. **Preparation:** finalise the protocol, lock the analysis plan, obtain ethics approval and access to records, and pilot the data collection form.
2. **Data collection:** extract records, check confirmed outcomes, then standardise and lock the dataset.
3. **Model development:** build, calibrate, internally validate and compare the models; independently check code and results.
4. **Completion:** finalise the web prototype, write the report and journal article, and hand over code and documentation.

## Expected Outcomes

The project seeks to develop a scientifically grounded and appropriately calibrated predictive model to support individualised risk assessment in prenatal screening research.

Expected research outputs include scientific publications, predictive models and a prototype web-based research application. Specifically:

- A description of amniocentesis results in women with a high-risk NIPT result, by type of trisomy.
- A locked model, published with its calibration and discrimination measures.
- A prototype web application with user guidance and a statement of its scope.
- A data extraction toolkit, data dictionary and reproducible analysis code.
- One journal article and one conference presentation.
- Five students trained in data management, statistical analysis and prediction model development.

## Scope and Limitations

The model is being developed for singleton pregnancies with a high-risk NIPT result for trisomy 21, 18 or 13. It does not apply to low-risk NIPT results, multiple pregnancy, mosaicism or other abnormalities.

- **Single centre:** the data come from one tertiary hospital, so the results may not hold elsewhere. Validation on independent data from several centres and testing platforms is needed.
- **Only women who had amniocentesis:** the model learns from cases with a karyotype and may not represent every woman with a high-risk NIPT result.
- **Biological differences:** fetal DNA in maternal blood comes mainly from the placenta, which does not always match the chromosomes of the fetus [10]. No model can remove this difference entirely.
- **Not for clinical use:** the model and web application are for research only. They set no threshold for deciding on, prioritising or delaying a procedure.

## Scientific and Clinical Significance

By integrating artificial intelligence, data science, medical genetics and obstetrics, this project explores how laboratory and clinical information can be leveraged to improve individualised assessment of fetal chromosomal abnormalities.

The research seeks to contribute to the advancement of precision medicine in maternal and fetal healthcare, while establishing a foundation for future research on artificial intelligence in prenatal screening and diagnosis.

The model is intended for research purposes and is not a substitute for definitive diagnostic testing or clinical judgement.

## References

1. Gil MM, Accurti V, Santacruz B, Plana MN, Nicolaides KH. Analysis of cell-free DNA in maternal blood in screening for aneuploidies: updated meta-analysis. *Ultrasound Obstet Gynecol*. 2017;50(3):302–314. [doi:10.1002/uog.17484](https://doi.org/10.1002/uog.17484)
2. Zhang H, Gao Y, Jiang F, et al. Non-invasive prenatal testing for trisomies 21, 18 and 13: clinical experience from 146,958 pregnancies. *Ultrasound Obstet Gynecol*. 2015;45(5):530–538. [doi:10.1002/uog.14792](https://doi.org/10.1002/uog.14792)
3. Sikkema-Raddatz B, Johansson LF, de Boer EN, et al. NIPTRIC: an online tool for clinical interpretation of non-invasive prenatal testing (NIPT) results. *Sci Rep*. 2016;6:38359. [doi:10.1038/srep38359](https://doi.org/10.1038/srep38359)
4. Gaudet E, Persson F, Saidel M. Z-score-based posttest risk as an alternative risk metric to positive predictive value following positive noninvasive prenatal screening. *Am J Obstet Gynecol*. 2025;232(4):367–372. [doi:10.1016/j.ajog.2024.12.017](https://doi.org/10.1016/j.ajog.2024.12.017)
5. Van Calster B, McLernon DJ, van Smeden M, Wynants L, Steyerberg EW. Calibration: the Achilles heel of predictive analytics. *BMC Med*. 2019;17:230. [doi:10.1186/s12916-019-1466-7](https://doi.org/10.1186/s12916-019-1466-7)
6. Salomon LJ, Sotiriadis A, Wulff CB, Odibo A, Akolekar R. Risk of miscarriage following amniocentesis or chorionic villus sampling: systematic review of literature and updated meta-analysis. *Ultrasound Obstet Gynecol*. 2019;54(4):442–451. [doi:10.1002/uog.20353](https://doi.org/10.1002/uog.20353)
7. Riley RD, Snell KIE, Ensor J, et al. Minimum sample size for developing a multivariable prediction model: Part II – binary and time-to-event outcomes. *Stat Med*. 2019;38(7):1276–1296. [doi:10.1002/sim.7992](https://doi.org/10.1002/sim.7992)
8. Collins GS, Moons KGM, Dhiman P, et al. TRIPOD+AI statement: updated guidance for reporting clinical prediction models that use regression or machine learning methods. *BMJ*. 2024;385:e078378. [doi:10.1136/bmj-2023-078378](https://doi.org/10.1136/bmj-2023-078378)
9. Moons KGM, Damen JAA, Kaul T, et al. PROBAST+AI: an updated quality, risk of bias, and applicability assessment tool for prediction models using regression or artificial intelligence methods. *BMJ*. 2025;388:e082505. [doi:10.1136/bmj-2024-082505](https://doi.org/10.1136/bmj-2024-082505)
10. Grati FR, Malvestiti F, Ferreira JCPB, et al. Fetoplacental mosaicism: potential implications for false-positive and false-negative noninvasive prenatal screening results. *Genet Med*. 2014;16(8):620–624. [doi:10.1038/gim.2014.3](https://doi.org/10.1038/gim.2014.3)
