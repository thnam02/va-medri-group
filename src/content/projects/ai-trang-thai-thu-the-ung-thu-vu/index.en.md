---
title: Multimodal Deep Learning for Predicting ER, PR and HER2 Status in Breast Cancer
coverAlt: Architecture of the multimodal multitask network that predicts ER, PR and HER2 status from gene expression, clinical data and whole-slide histopathology images
summary: 'When gene expression data are available, do pathology images and clinical information improve predictions of ER, PR and HER2 status? The team explored this question in two breast cancer cohorts.'
---

## Project overview

The team developed a deep learning model that combines whole-slide pathology images, gene expression profiles and clinical features to predict all three receptor statuses jointly. The study also examined how closely predicted probabilities matched observed positivity rates when the model was applied to a different cohort.

## Research background

Oestrogen receptor (ER), progesterone receptor (PR) and human epidermal growth factor receptor 2 (HER2) status help guide breast cancer treatment. Expression levels of *ESR1*, *PGR* and *ERBB2* already provide substantial information about the corresponding receptors. The team therefore used a model based on these three genes as a benchmark to assess the added value of multimodal deep learning.

## Research objectives

- Assess how well the model distinguishes positive from negative cases for each receptor.
- Examine the contribution of each data source and compare the multimodal model with simpler alternatives.
- Evaluate how well predicted probabilities remain calibrated across cohorts.

## Methods

Separate encoders processed H&E-stained whole-slide images, tumour gene expression profiles and clinical information on age and disease stage. An attention mechanism combined these features to estimate the probability of a positive result for each receptor.

In the extended study, the team developed the model using TCGA-BRCA (1,051 patients) and evaluated it on CPTAC-BRCA (120 patients). The number of patients with available reference results varied by receptor. The team had examined CPTAC-BRCA data during earlier model development.

## Key findings

The table reports the area under the receiver operating characteristic curve (AUC) from the [bioRxiv preprint, version 1](https://www.biorxiv.org/content/10.64898/2026.11.01.761587v1). AUC measures how well the model distinguishes positive from negative cases.

<table>
  <thead>
    <tr>
      <th scope="col">Receptor</th>
      <th scope="col" style="text-align: right">TCGA-BRCA (AUC)</th>
      <th scope="col" style="text-align: right">CPTAC-BRCA (AUC)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th scope="row">ER</th>
      <td style="text-align: right">0.943</td>
      <td style="text-align: right">0.952</td>
    </tr>
    <tr>
      <th scope="row">PR</th>
      <td style="text-align: right">0.901</td>
      <td style="text-align: right">0.937</td>
    </tr>
    <tr>
      <th scope="row">HER2</th>
      <td style="text-align: right">0.860</td>
      <td style="text-align: right">0.918</td>
    </tr>
  </tbody>
</table>

On CPTAC-BRCA, the mean AUC across the three receptors was **0.936** for the multimodal model and **0.957** for logistic regression using only the three gene expression measurements. The study found no clear predictive gain from combining additional data sources. The multimodal model tended to overestimate the probability of a positive result, particularly for HER2. Only 13 of the 95 patients with known HER2 status were HER2-positive.

## Significance and limitations

A model can distinguish positive from negative cases well while still producing inaccurate probability estimates. These findings highlight the importance of assessing both discrimination and calibration and comparing complex models with simpler alternatives before considering clinical use.

*The model is intended for research. There is insufficient evidence to support its use as a replacement for standard receptor testing.*

## Publications and awards

Springer published the initial study in the proceedings of IUKM 2026. The extended bioRxiv preprint examines the added predictive value of multimodal learning and how well model predictions remain calibrated across cohorts.

The two publications and three awards from this project are listed under [Project outputs](#outputs-title).
