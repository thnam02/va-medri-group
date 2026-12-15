---
title: Multimodal Deep Learning for Breast Cancer Receptor Status Prediction
coverAlt: Architecture of the multimodal multitask network that predicts ER, PR and HER2 status from gene expression, clinical data and whole-slide histopathology images
summary: Developing multimodal deep learning approaches that integrate molecular, histopathological and clinical data to investigate breast cancer biology and evaluate the contribution of multimodal data integration to precision oncology.
---

## Project Overview

This project investigates the application of artificial intelligence to breast cancer characterisation by integrating biological and clinical information across multiple scales, from gene expression and tissue morphology to patient-level clinical characteristics.

The research focuses on developing and evaluating multimodal, multi-task deep learning models for the joint prediction of ER, PR and HER2 status. It also examines the complementary contributions of individual data modalities and the reliability of predictive models across patient populations.

## Research Background

Breast cancer encompasses a heterogeneous group of malignancies with diverse genetic, molecular, histopathological and clinical characteristics. Oestrogen receptor (ER), progesterone receptor (PR) and human epidermal growth factor receptor 2 (HER2) status play central roles in tumour classification, prognostic assessment and treatment selection.

Advances in digital pathology, sequencing technologies and artificial intelligence have created new opportunities for computational cancer research. An important scientific question remains whether integrating multiple data modalities provides meaningful predictive value beyond simpler models based on established molecular biomarkers.

## Research Objectives

- Develop a multimodal, multi-task deep learning framework for breast cancer characterisation.
- Investigate relationships between molecular profiles, tissue morphology and tumour receptor status.
- Quantify modality-specific contributions and the incremental predictive value of multimodal integration.
- Evaluate model generalisability, probability calibration and interpretability across patient cohorts.

## Methodology

The research team developed a deep learning architecture integrating three complementary sources of biomedical information.

<table>
  <thead>
    <tr>
      <th scope="col">Data modality</th>
      <th scope="col">Information captured</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th scope="row">Histopathological whole-slide images</th>
      <td>Cellular morphology, tissue architecture and spatial characteristics</td>
    </tr>
    <tr>
      <th scope="row">Gene expression profiles</th>
      <td>Molecular characteristics and transcriptional activity</td>
    </tr>
    <tr>
      <th scope="row">Clinical data</th>
      <td>Patient characteristics and disease stage</td>
    </tr>
  </tbody>
</table>

Each modality is processed through a dedicated encoder, with the resulting representations integrated through an attention-based fusion mechanism. The model jointly predicts ER, PR and HER2 status within a unified multi-task architecture.

The evaluation draws on the TCGA-BRCA and CPTAC-BRCA cohorts and incorporates predictive performance assessment, ablation studies, comparisons with reference models and analyses of biological interpretability.

## Research Findings and Achievements

### Research findings

The extended study, available as a [preprint](https://www.biorxiv.org/content/10.64898/2026.11.01.761587v1), demonstrated high discriminatory performance across both cohorts.

<table>
  <thead>
    <tr>
      <th scope="col">Biomarker</th>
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

Further analyses found no clear incremental predictive benefit over a three-gene reference model using *ESR1*, *PGR* and *ERBB2*. Probability calibration across cohorts also remained a substantial challenge.

### Scientific publications

- [A Multimodal Deep Learning Framework for Breast Cancer Receptor Status Prediction](https://doi.org/10.1007/978-981-92-5641-9_9) — IUKM 2026, Springer, LNAI 16918.
- [Development and Cross-Cohort Evaluation of a Multimodal Deep-Learning Model for ER, PR and HER2 Status Classification in Breast Cancer](https://doi.org/10.64898/2026.11.01.761587) — bioRxiv, 2026. Accepted for publication in Scientific Reports, Nature Portfolio.

### Research awards

- Encouragement Award, 23rd National Young Scientists Conference in Health Sciences.
- Second Prize, Vietnamese Young Intellectuals Forum in Australia.
- Third Prize, Hanoi Medical University Young Scientists Conference.

## Scientific and Clinical Significance

This project helps clarify the value and limitations of multimodal deep learning in breast cancer research, particularly in exploring the relationship between tissue morphology and the molecular characteristics of tumours.

A key contribution of the research is its emphasis on jointly assessing predictive performance, the reliability of predicted probabilities, incremental value over existing methods and generalisability when developing artificial intelligence for medicine.

These findings provide a foundation for further research in computational oncology, biomarker discovery and methods that support precision medicine.

The models developed in this project are intended for research purposes, and there is insufficient evidence for them to replace standard receptor testing in clinical practice.
