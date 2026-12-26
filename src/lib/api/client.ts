
// src/lib/api/client.ts
//
// Compatibility layer for older feature imports.
// All network requests are delegated to the canonical JWT-aware API
// implementation in ../api. Do not add a separate fetch implementation here.

import {
  authApi as sharedAuthApi,
  profileApi as sharedProfileApi,
  consentApi as sharedConsentApi,
  assessmentApi as sharedAssessmentApi,
  planningApi as sharedPlanningApi,
  planApi as sharedPlanApi,
  educationApi as sharedEducationApi,
  journeyApi as sharedJourneyApi,
  assistantApi as sharedAssistantApi,
  coverApi as sharedCoverApi,
  supportApi as sharedSupportApi,
  paymentApi as sharedPaymentApi,
  healthApi as sharedHealthApi,
  referenceApi,
} from "../api";

import type { CreatePlanRequest } from "../api";

/* -------------------------------------------------------------------------- */
/* AUTH                                                                        */
/* -------------------------------------------------------------------------- */

export const authApi = sharedAuthApi;

/* -------------------------------------------------------------------------- */
/* PROFILE                                                                     */
/* -------------------------------------------------------------------------- */

export const profileApi = {
  get: () => sharedProfileApi.get(),

  update: (body: Parameters<typeof sharedProfileApi.update>[0]) =>
    sharedProfileApi.update(body),
};

/* -------------------------------------------------------------------------- */
/* CONSENT                                                                     */
/* -------------------------------------------------------------------------- */

export const consentsApi = {
  healthData: (granted: boolean) =>
    sharedConsentApi.setHealthData(granted),
};

export const consentApi = sharedConsentApi;

/* -------------------------------------------------------------------------- */
/* ASSESSMENT                                                                  */
/* -------------------------------------------------------------------------- */

export const assessmentApi = {
  create: (body: Parameters<typeof sharedAssessmentApi.create>[0]) =>
    sharedAssessmentApi.create(body),
};

/* -------------------------------------------------------------------------- */
/* PLANNING                                                                    */
/* -------------------------------------------------------------------------- */

export const planningApi = {
  project: (body: Parameters<typeof sharedPlanningApi.project>[0]) =>
    sharedPlanningApi.project(body),
};

/* -------------------------------------------------------------------------- */
/* PLANS                                                                       */
/* -------------------------------------------------------------------------- */

export const plansApi = {
  create: (body: Parameters<typeof sharedPlanApi.create>[0]) =>
    sharedPlanApi.create(body),

  get: (planId: string) =>
    sharedPlanApi.get(planId),

  abandon: (planId: string) =>
    sharedPlanApi.abandon(planId),

  update: (
    planId: string,
    body: Parameters<typeof sharedPlanApi.update>[1],
  ) => sharedPlanApi.update(planId, body),

  setFacility: (planId: string, facilityId: string | null) =>
    sharedPlanApi.setFacility(planId, facilityId),

  progress: (planId: string) =>
    sharedPlanApi.progress(planId),
};

export const planApi = sharedPlanApi;

/* -------------------------------------------------------------------------- */
/* EDUCATION                                                                   */
/* -------------------------------------------------------------------------- */

export const educationApi = {
  modules: () => sharedEducationApi.modules(),
};

/* -------------------------------------------------------------------------- */
/* JOURNEY / MILESTONES                                                        */
/* -------------------------------------------------------------------------- */

export const milestonesApi = {
  list: () => sharedJourneyApi.milestones(),

  mark: (milestoneId: string, done: boolean) =>
    sharedJourneyApi.mark(milestoneId, done),
};

export const journeyApi = sharedJourneyApi;

/* -------------------------------------------------------------------------- */
/* ASSISTANT                                                                   */
/* -------------------------------------------------------------------------- */

export const assistantApi = {
  query: (question: string) =>
    sharedAssistantApi.query(question),
};

/* -------------------------------------------------------------------------- */
/* COVER                                                                       */
/* -------------------------------------------------------------------------- */

export const coverApi = {
  status: () => sharedCoverApi.status(),

  enrol: (body: Parameters<typeof sharedCoverApi.enrol>[0]) =>
    sharedCoverApi.enrol(body),

  cancel: () => sharedCoverApi.cancel(),
};

/* -------------------------------------------------------------------------- */
/* SUPPORT                                                                     */
/* -------------------------------------------------------------------------- */

export const supportApi = {
  ticket: (body: Parameters<typeof sharedSupportApi.createTicket>[0]) =>
    sharedSupportApi.createTicket(body),
};

/* -------------------------------------------------------------------------- */
/* EXPORTS                                                                     */
/* -------------------------------------------------------------------------- */

export const exportsApi = {
  create: (format: "JSON" | "CSV" = "JSON") =>
    sharedSupportApi.requestExport(format),

  poll: (id: string) =>
    sharedSupportApi.getExport(id),
};

/* -------------------------------------------------------------------------- */
/* PAYMENTS                                                                    */
/* -------------------------------------------------------------------------- */

export const contributionsApi = {
  initiate: (
    body: Parameters<typeof sharedPaymentApi.initiateContribution>[0],
  ) => sharedPaymentApi.initiateContribution(body),

  list: () => sharedPaymentApi.listContributions(),

  get: (id: string) =>
    sharedPaymentApi.getContribution(id),
};

export const withdrawalsApi = {
  quote: (
    body: Parameters<typeof sharedPaymentApi.quoteWithdrawal>[0],
  ) => sharedPaymentApi.quoteWithdrawal(body),

  initiate: (
    body: Parameters<typeof sharedPaymentApi.initiateWithdrawal>[0],
  ) => sharedPaymentApi.initiateWithdrawal(body),

  list: () => sharedPaymentApi.listWithdrawals(),
};

export const paymentApi = sharedPaymentApi;

/* -------------------------------------------------------------------------- */
/* HEALTH                                                                      */
/* -------------------------------------------------------------------------- */

export const healthApi = {
  check: () => sharedHealthApi.check(),
};

/* -------------------------------------------------------------------------- */
/* REFERENCE DATA                                                              */
/* -------------------------------------------------------------------------- */

export const hospitalsApi = {
  search: (...args: Parameters<typeof referenceApi.hospitals>) =>
    referenceApi.hospitals(...args),
};

/* -------------------------------------------------------------------------- */
/* COMPATIBILITY TYPES                                                         */
/* -------------------------------------------------------------------------- */

export type PlanCreateBody = CreatePlanRequest;
