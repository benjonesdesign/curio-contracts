// Emits src/main/kotlin/com/curio/contracts/APITypes.kt from the Zod schemas in src/api/*.ts —
// the same schemas gen-swift-api.ts covers, and the same ones the web app imports to validate
// req/res at the route boundary. One definition, three consumers: TS gets it natively (z.infer),
// Swift and Kotlin get it via their respective walkers below. Kept in exact lockstep with
// gen-swift-api.ts — same imports, same registerName() calls, same emit order — so the two files
// can be diffed against each other to catch a forgotten platform when a new contract is added.
import { writeFileSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { registerName, emitKotlin, flush } from "./zod-to-kotlin.js";

import { ApiErrorSchema } from "../src/api/common.js";
import {
  IdentifyRequestSchema, IdentifyResponseSchema, IdentifyAmbiguousResponseSchema,
  IdentifyCandidateSchema, IdentifyAmbiguousTierSchema,
} from "../src/api/identify.js";
import { CaptureCommitRequestSchema, CaptureCommitResponseSchema, ShotQualityDescriptorSchema } from "../src/api/capture-commit.js";
import {
  RecommendRequestSchema, RecommendResponseSchema, RecommendedRouteSchema,
  RecommendBatchRequestSchema, RecommendBatchResponseSchema, RecommendBatchCardInputSchema, RecommendBatchResultSchema,
  PricingSettingsSchema,
} from "../src/api/recommend.js";
import { CardSearchRequestSchema, CardSearchResponseSchema, CardSearchResultSchema } from "../src/api/card-search.js";
import { PriceRequestSchema, PriceResponseSchema } from "../src/api/price.js";
import { CertLookupRequestSchema, CertLookupResponseSchema } from "../src/api/cert-lookup.js";
import { ChannelListingRequestSchema, ChannelListingResponseSchema } from "../src/api/channel-listing.js";
import {
  CatalogueLookupRequestSchema, CatalogueLookupResponseSchema, CatalogueLookupMatchSchema,
} from "../src/api/catalogue-lookup.js";
import {
  DecideRequestSchema, DecideResponseSchema, DecisionSchema, DecisionEconomicsSchema,
  DecisionAlternativeSchema, QuickScanRequestSchema, QuickScanResponseSchema,
  QuickScanCandidateSchema, RouteReasonSchema, AlternativeReasonSchema, DegradedReasonSchema,
  PriceProvenanceSchema, DecisionGradeEVSchema, DecisionAssumptionSchema, DecisionAssumptionCodeSchema, DecideBatchRequestSchema,
  DecideBatchResponseSchema, DecideBatchResultSchema, DecideBatchCardSchema,
} from "../src/api/decide.js";
import {
  LiquiditySchema, DecisionUnavailableSchema, FeeNotSetReasonSchema, MaxBuyUnavailableReasonSchema, PriceKindSchema, PostageServiceSchema, PostageBasisSchema, PostageForSchema,
} from "../src/api/common.js";
import {
  EditionAmbiguitySchema, CardValueRequestSchema, CardValueResponseSchema,
  PriceBandSchema, CardValueEconomicsSchema,
} from "../src/api/card-value.js";
import {
  RepriceApplyRequestSchema, RepriceApplyResponseSchema, RepriceApplyResultSchema,
  RepriceChannelOutcomeSchema, RepricingFlagSchema, RepricingFlagsResponseSchema,
  RepricingDirectionSchema,
} from "../src/api/reprice.js";
import {
  EbayPublishRequestSchema, EbayPublishSuccessSchema, EbayPublishErrorResponseSchema,
  EbayPublishErrorSchema, EbayListingFormatSchema,
} from "../src/api/ebay-publish.js";
import { EntitlementSchema, EntitlementResponseSchema } from "../src/api/entitlement.js";
import { VerificationEventRequestSchema, VerificationEventResponseSchema } from "../src/api/verification-event.js";
import {
  ScanTraceRequestSchema, ScanTraceResponseSchema, ScanTraceMatchSchema, ScanTraceOcrSchema, ScanTraceAnswerSchema,
  ScanTraceOutcomeSchema, ScanTracePlatformSchema,
} from "../src/api/scan-trace.js";
import { InspectionDepthHintRequestSchema, InspectionDepthHintResponseSchema } from "../src/api/inspection-depth.js";
import { SignedPhotoUrlRequestSchema, SignedPhotoUrlResponseSchema, SignedPhotoUrlResultSchema } from "../src/api/signed-photo-url.js";
import {
  IdentifyMatchRequestSchema, IdentifyMatchResponseSchema, IdentifyMatchCandidateSchema, IdentifyMatchUnavailableReasonSchema,
} from "../src/api/identify-match.js";
import { PricingRuleSchema, PricingRuleInputSchema, PricingRuleListResponseSchema } from "../src/api/pricing-rule.js";
import {
  ListingTemplateSchema, ListingTemplateInputSchema, ListingTemplateListResponseSchema,
  ListingTemplateTokenSchema,
} from "../src/api/listing-template.js";
import { PricingBreakdownRequestSchema, PricingBreakdownResponseSchema } from "../src/api/pricing-breakdown.js";
import {
  PricedBreakdownSchema, PricedLineSchema, PricedLineSourceSchema, PricedLineEditKeySchema,
  PricedBreakdownModeSchema, PricedTotalsSchema, PricedCompareSchema, PricedChannelSchema,
  FeeBasisSchema, PricedFeePositionSchema, PricedNotSetSchema, PricedPriceSchema, PostageModeSchema, PerOrderBandSchema,
} from "../src/api/priced-breakdown.js";
import {
  ProfileResponseSchema, ProfilePatchSchema, DispatchAddressSchema, StoredPricingSettingsSchema,
  DispatchAddressPatchSchema, StoredPricingSettingsPatchSchema, EffectivePricingSettingsSchema,
} from "../src/api/profile.js";
import {
  ProfileSettingsPatchSchema, ProfileSettingsResponseSchema, ProfileSettingsInvalidSchema, ProfileSettingsViewSchema,
  ProfileSettingsNotSetSchema, StoredPostageRulesSchema, StoredPostageServiceSchema,
} from "../src/api/profile-settings.js";
import { PhysicalCardSchema, PhysicalCardStatusSchema, SetAsideReasonSchema } from "../src/api/physical-card.js";
import { InventoryStatusKeySchema } from "../src/api/inventory-list.js";
import {
  GradedCreateRequestSchema, GradedCreateResponseSchema, SlabGraderSchema, SlabCollectionTypeSchema, CertCheckSchema,
} from "../src/api/inventory-graded.js";
import {
  ChangeCardRequestSchema, ChangeCardResponseSchema, ChangeCardIdentitySchema, ChangeCardOutcomeSchema,
  ChangeCardRefusalReasonSchema,
} from "../src/api/inventory-change-card.js";
import {
  OwnedCopySchema, OwnedCopiesSummarySchema, QuickScanMarketSchema, KeepItRequestSchema, KeepItResponseSchema,
  KeepItOutcomeSchema, KeepItRefusalReasonSchema,
  UndoKeepItRequestSchema, UndoKeepItResponseSchema, UndoKeepItOutcomeSchema, UndoKeepItRefusalReasonSchema,
} from "../src/api/quick-scan-owned.js";
import {
  ChangeCardHistoryResponseSchema, ChangeCardHistoryEventSchema, ChangeCardSnapshotSchema,
  ChangeCardUndoRefusalReasonSchema, ChangeCardUndoOutcomeSchema, ChangeCardRestorableSchema,
  UndoChangeCardRequestSchema, UndoChangeCardResponseSchema,
} from "../src/api/inventory-change-card-undo.js";
import {
  MineRequestSchema, SetAsideRequestSchema, PutBackRequestSchema, StopHoldingRequestSchema, InventoryChangeResponseSchema,
  InventoryChangeResultSchema, InventoryChangeSummarySchema, InventoryChangeRefusalReasonSchema,
  InventoryChangeOutcomeSchema, StatsResponseSchema, InventoryCountsSchema, CollectionValueSchema,
} from "../src/api/inventory-change.js";
import {
  ListingRefusalSchema, ListingRefusalCodeSchema, ListingRefusalReasonSchema,
} from "../src/api/listing-refusal.js";
import {
  GamesResponseSchema, GameInfoSchema, GameAvailabilitySchema, GameRefusalSchema, GameRefusalCodeSchema,
  UnavailableGameSchema,
} from "../src/api/game-availability.js";
import {
  ListingPreviewRequestSchema, ListingPreviewItemRequestSchema, ListingPreviewResponseSchema,
  ListingPreviewItemSchema, ListingPreviewTotalsSchema, ListingPreviewGroupSchema,
} from "../src/api/listing-preview.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");

// Name the shared/reused nested types explicitly so every route that references them (e.g.
// RecommendedRoute inside both RecommendResponse.route and .alternatives[].route) emits one
// Kotlin type, reused — not a duplicate per call site.
// W15 Phase 1: shared names for the scan trace, registered before any emit.
registerName(ScanTraceMatchSchema, "ScanTraceMatch");
registerName(ScanTraceOcrSchema, "ScanTraceOcr");
registerName(ScanTraceAnswerSchema, "ScanTraceAnswer");
registerName(ScanTraceOutcomeSchema, "ScanTraceOutcome");
registerName(ScanTracePlatformSchema, "ScanTracePlatform");
registerName(RecommendedRouteSchema, "RecommendedRoute");
registerName(CardSearchResultSchema, "CardSearchResult");
registerName(RecommendBatchCardInputSchema, "RecommendBatchCardInput");
registerName(RecommendBatchResultSchema, "RecommendBatchResult");
// Shared by RecommendRequest and RecommendBatchRequest — one PricingSettings class, not two.
registerName(PricingSettingsSchema, "PricingSettings");
// Registered before any emitKotlin call so it comes out as one shared `CatalogueLookupMatch`
// class wherever it's referenced — both CatalogueLookupResponse.match and
// CaptureCommitRequest.resolvedMatch point at this same schema object.
registerName(CatalogueLookupMatchSchema, "CatalogueLookupMatch");

// ── /api/decide + /api/quick-scan (one decision shape, two entry points) ─────────────────────
// Registered BEFORE any emit so Decision comes out as ONE shared type wherever it's referenced —
// DecideResponse.decision and QuickScanResponse.decision must be the same class on the client, not
// two structurally-identical ones. Same reason CatalogueLookupMatch is registered above.
registerName(RouteReasonSchema, "RouteReason");
registerName(AlternativeReasonSchema, "AlternativeReason");
registerName(DegradedReasonSchema, "DegradedReason");
registerName(LiquiditySchema, "Liquidity");
registerName(DecisionUnavailableSchema, "DecisionUnavailable");
registerName(EditionAmbiguitySchema, "EditionAmbiguity");
registerName(DecideBatchResultSchema, "DecideBatchResult");
registerName(DecideBatchCardSchema, "DecideBatchCard");
registerName(PriceProvenanceSchema, "PriceProvenance");
registerName(DecisionGradeEVSchema, "DecisionGradeEV");
registerName(DecisionSchema, "Decision");
registerName(DecisionEconomicsSchema, "DecisionEconomics");
registerName(DecisionAlternativeSchema, "DecisionAlternative");
// Named explicitly: the generator would take "Code" from the field name, which is far too
// generic a type to ship to three platforms.
registerName(DecisionAssumptionCodeSchema, "DecisionAssumptionCode");
registerName(DecisionAssumptionSchema, "DecisionAssumption");
// Named explicitly for two reasons. The generator would take "Error" from the field name,
// which shadows Swift.Error and compiles while changing what every unqualified `Error` in
// the module means — the generator now refuses that outright. And an error union wants the
// route in its name: a client holding an `EbayPublishError` knows where it came from.
registerName(EbayPublishErrorSchema, "EbayPublishError");
// Named because the emitter would take "Ebay" and "Economics" from the FIELD names and, both
// being taken already, invent Ebay2 and Economics2 — two unrelated concepts looking like a
// versioned pair. The digit-suffix guard is right that the fix is a name, not a debt entry.
registerName(PriceBandSchema, "PriceBand");
registerName(CardValueEconomicsSchema, "CardValueEconomics");
registerName(RepricingDirectionSchema, "RepricingDirection");
registerName(ListingTemplateTokenSchema, "ListingTemplateToken");
registerName(EbayListingFormatSchema, "EbayListingFormat");
registerName(RepriceChannelOutcomeSchema, "RepriceChannelOutcome");
registerName(RepriceApplyResultSchema, "RepriceApplyResult");
registerName(QuickScanCandidateSchema, "QuickScanCandidate");
// Same reasoning: one shared ShotQualityDescriptor class, not a duplicate emitted only because
// it's nested inside CaptureCommitRequest.shotQuality.
registerName(ShotQualityDescriptorSchema, "ShotQualityDescriptor");
registerName(SignedPhotoUrlResultSchema, "SignedPhotoUrlResult");
// Shared between ProfileResponse and ProfilePatch — one class each, not a duplicate per shape.
registerName(DispatchAddressSchema, "DispatchAddress");
registerName(StoredPricingSettingsSchema, "StoredPricingSettings");
registerName(DispatchAddressPatchSchema, "DispatchAddressPatch");
registerName(StoredPricingSettingsPatchSchema, "StoredPricingSettingsPatch");
registerName(StoredPostageRulesSchema, "StoredPostageRules");
registerName(StoredPostageServiceSchema, "StoredPostageService");
registerName(ProfileSettingsViewSchema, "ProfileSettingsView");
registerName(ProfileSettingsNotSetSchema, "ProfileSettingsNotSet");
registerName(IdentifyCandidateSchema, "IdentifyCandidate");
registerName(IdentifyAmbiguousTierSchema, "IdentifyAmbiguousTier");

// v0.2.0: a null most-to-pay / null fee carries a reason. Named here, once, and shared by every
// schema that reports them — an inline copy per schema is how `Liquidity2` was minted.
registerName(MaxBuyUnavailableReasonSchema, "MaxBuyUnavailableReason");
registerName(FeeNotSetReasonSchema, "FeeNotSetReason");
// Hoisted out of PricingBreakdownResponse's inline enum so PricedPrice.kind reuses it; the
// generated name is unchanged (it was "PriceKind" from the field name).
registerName(PriceKindSchema, "PriceKind");
registerName(EffectivePricingSettingsSchema, "EffectivePricingSettings");
// PricedBreakdown (v0.2.0, additive). Every nested type named: `source` is already three unrelated
// vocabularies in this contract (Source/Source2/Source3 are debt), so a fourth inferred from the
// field name would be the next digit-suffix.
// Registered BEFORE any emit: PricedBreakdown is now reached as a NESTED field first (PricingBreakdownResponse.
// breakdown, DecideResponse.breakdown), and an unregistered nested schema takes its FIELD name —
// it came out as `Breakdown`.
registerName(PricedBreakdownSchema, "PricedBreakdown");
registerName(PricedLineSchema, "PricedLine");
registerName(PricedLineSourceSchema, "PricedLineSource");
registerName(PricedLineEditKeySchema, "PricedLineEditKey");
registerName(PricedBreakdownModeSchema, "PricedBreakdownMode");
registerName(PricedTotalsSchema, "PricedTotals");
registerName(PricedCompareSchema, "PricedCompare");
registerName(PricedChannelSchema, "PricedChannel");
registerName(FeeBasisSchema, "FeeBasis");
registerName(PricedFeePositionSchema, "PricedFeePosition");
registerName(PricedNotSetSchema, "PricedNotSet");
registerName(PricedPriceSchema, "PricedPrice");
registerName(PostageModeSchema, "PostageMode");
registerName(PerOrderBandSchema, "PerOrderBand");
registerName(PostageServiceSchema, "PostageService");
registerName(PostageBasisSchema, "PostageBasis");
registerName(PostageForSchema, "PostageFor");

// v0.2.0: the copy, its status, and the ONE closed refusal vocabulary. Every enum named here so
// the emitter never mints a digit-suffixed twin (`status`, `reason`, `code` and `availability` are
// all field names that recur across unrelated schemas).
registerName(PhysicalCardStatusSchema, "PhysicalCardStatus");
registerName(SetAsideReasonSchema, "SetAsideReason");
registerName(InventoryStatusKeySchema, "InventoryStatusKey");
registerName(SlabGraderSchema, "SlabGrader");
registerName(SlabCollectionTypeSchema, "SlabCollectionType");
registerName(CertCheckSchema, "CertCheck");
registerName(InventoryChangeRefusalReasonSchema, "InventoryChangeRefusalReason");
registerName(InventoryChangeOutcomeSchema, "InventoryChangeOutcome");
registerName(ChangeCardRefusalReasonSchema, "ChangeCardRefusalReason");
registerName(ChangeCardOutcomeSchema, "ChangeCardOutcome");
registerName(ChangeCardIdentitySchema, "ChangeCardIdentity");
registerName(OwnedCopySchema, "OwnedCopy");
registerName(OwnedCopiesSummarySchema, "OwnedCopiesSummary");
registerName(QuickScanMarketSchema, "QuickScanMarket");
registerName(KeepItOutcomeSchema, "KeepItOutcome");
registerName(KeepItRefusalReasonSchema, "KeepItRefusalReason");
registerName(UndoKeepItOutcomeSchema, "UndoKeepItOutcome");
registerName(UndoKeepItRefusalReasonSchema, "UndoKeepItRefusalReason");
registerName(ChangeCardUndoRefusalReasonSchema, "ChangeCardUndoRefusalReason");
registerName(ChangeCardUndoOutcomeSchema, "ChangeCardUndoOutcome");
registerName(ChangeCardRestorableSchema, "ChangeCardRestorable");
registerName(ChangeCardSnapshotSchema, "ChangeCardSnapshot");
registerName(ChangeCardHistoryEventSchema, "ChangeCardHistoryEvent");
registerName(InventoryChangeResultSchema, "InventoryChangeResult");
registerName(InventoryChangeSummarySchema, "InventoryChangeSummary");
registerName(InventoryCountsSchema, "InventoryCounts");
registerName(CollectionValueSchema, "CollectionValue");
registerName(PhysicalCardSchema, "PhysicalCard");
registerName(ListingRefusalReasonSchema, "ListingRefusalReason");
registerName(ListingRefusalCodeSchema, "ListingRefusalCode");
registerName(ListingRefusalSchema, "ListingRefusal");
registerName(GameAvailabilitySchema, "GameAvailability");
registerName(GameInfoSchema, "GameInfo");
registerName(GameRefusalCodeSchema, "GameRefusalCode");
registerName(GameRefusalSchema, "GameRefusal");
registerName(UnavailableGameSchema, "UnavailableGame");
registerName(ListingPreviewItemRequestSchema, "ListingPreviewItemRequest");
registerName(ListingPreviewItemSchema, "ListingPreviewItem");
registerName(ListingPreviewTotalsSchema, "ListingPreviewTotals");
registerName(ListingPreviewGroupSchema, "ListingPreviewGroup");

emitKotlin(ApiErrorSchema, "ApiError");
emitKotlin(IdentifyRequestSchema, "IdentifyRequest");
emitKotlin(IdentifyResponseSchema, "IdentifyResponse");
emitKotlin(IdentifyAmbiguousResponseSchema, "IdentifyAmbiguousResponse");
emitKotlin(CaptureCommitRequestSchema, "CaptureCommitRequest");
emitKotlin(CaptureCommitResponseSchema, "CaptureCommitResponse");
emitKotlin(RecommendRequestSchema, "RecommendRequest");
emitKotlin(RecommendResponseSchema, "RecommendResponse");
emitKotlin(RecommendBatchRequestSchema, "RecommendBatchRequest");
emitKotlin(RecommendBatchResponseSchema, "RecommendBatchResponse");
emitKotlin(CardSearchRequestSchema, "CardSearchRequest");
emitKotlin(CardSearchResponseSchema, "CardSearchResponse");
emitKotlin(PriceRequestSchema, "PriceRequest");
emitKotlin(PriceResponseSchema, "PriceResponse");
emitKotlin(CertLookupRequestSchema, "CertLookupRequest");
emitKotlin(CertLookupResponseSchema, "CertLookupResponse");
emitKotlin(ChannelListingRequestSchema, "ChannelListingRequest");
emitKotlin(ChannelListingResponseSchema, "ChannelListingResponse");
emitKotlin(CatalogueLookupRequestSchema, "CatalogueLookupRequest");
emitKotlin(CatalogueLookupResponseSchema, "CatalogueLookupResponse");
emitKotlin(EntitlementSchema, "Entitlement");
emitKotlin(EntitlementResponseSchema, "EntitlementResponse");
emitKotlin(VerificationEventRequestSchema, "VerificationEventRequest");
emitKotlin(VerificationEventResponseSchema, "VerificationEventResponse");
emitKotlin(ScanTraceRequestSchema, "ScanTraceRequest");
emitKotlin(ScanTraceResponseSchema, "ScanTraceResponse");
emitKotlin(InspectionDepthHintRequestSchema, "InspectionDepthHintRequest");
emitKotlin(InspectionDepthHintResponseSchema, "InspectionDepthHintResponse");
emitKotlin(SignedPhotoUrlRequestSchema, "SignedPhotoUrlRequest");
emitKotlin(SignedPhotoUrlResponseSchema, "SignedPhotoUrlResponse");
emitKotlin(PricingRuleSchema, "PricingRule");
emitKotlin(PricingRuleInputSchema, "PricingRuleInput");
emitKotlin(PricingRuleListResponseSchema, "PricingRuleListResponse");
emitKotlin(ListingTemplateSchema, "ListingTemplate");
emitKotlin(ListingTemplateInputSchema, "ListingTemplateInput");
emitKotlin(ListingTemplateListResponseSchema, "ListingTemplateListResponse");
emitKotlin(PricingBreakdownRequestSchema, "PricingBreakdownRequest");
emitKotlin(PricingBreakdownResponseSchema, "PricingBreakdownResponse");
emitKotlin(ProfileResponseSchema, "ProfileResponse");
emitKotlin(ProfilePatchSchema, "ProfilePatch");
emitKotlin(ProfileSettingsPatchSchema, "ProfileSettingsPatch");
emitKotlin(IdentifyMatchRequestSchema, "IdentifyMatchRequest");
emitKotlin(IdentifyMatchResponseSchema, "IdentifyMatchResponse");
emitKotlin(ProfileSettingsResponseSchema, "ProfileSettingsResponse");
emitKotlin(ProfileSettingsInvalidSchema, "ProfileSettingsInvalid");
emitKotlin(PricedBreakdownSchema, "PricedBreakdown");
emitKotlin(PhysicalCardSchema, "PhysicalCard");
emitKotlin(ListingRefusalSchema, "ListingRefusal");
emitKotlin(GamesResponseSchema, "GamesResponse");
emitKotlin(GameRefusalSchema, "GameRefusal");
emitKotlin(ListingPreviewRequestSchema, "ListingPreviewRequest");
emitKotlin(ListingPreviewResponseSchema, "ListingPreviewResponse");
emitKotlin(MineRequestSchema, "MineRequest");
emitKotlin(SetAsideRequestSchema, "SetAsideRequest");
emitKotlin(PutBackRequestSchema, "PutBackRequest");
emitKotlin(StopHoldingRequestSchema, "StopHoldingRequest");
// A standalone enum with no referent inside the contract yet (the list rows arrive with the list
// contract), so nothing pulls it in; emitted so a client can compile its status switch now.
emitKotlin(InventoryStatusKeySchema, "InventoryStatusKey");
emitKotlin(InventoryChangeResponseSchema, "InventoryChangeResponse");
emitKotlin(ChangeCardRequestSchema, "ChangeCardRequest");
emitKotlin(ChangeCardResponseSchema, "ChangeCardResponse");
emitKotlin(KeepItRequestSchema, "KeepItRequest");
emitKotlin(KeepItResponseSchema, "KeepItResponse");
emitKotlin(UndoKeepItRequestSchema, "UndoKeepItRequest");
emitKotlin(UndoKeepItResponseSchema, "UndoKeepItResponse");
emitKotlin(ChangeCardHistoryResponseSchema, "ChangeCardHistoryResponse");
emitKotlin(UndoChangeCardRequestSchema, "UndoChangeCardRequest");
emitKotlin(UndoChangeCardResponseSchema, "UndoChangeCardResponse");
emitKotlin(StatsResponseSchema, "StatsResponse");
emitKotlin(GradedCreateRequestSchema, "GradedCreateRequest");
emitKotlin(GradedCreateResponseSchema, "GradedCreateResponse");


emitKotlin(DecideRequestSchema, "DecideRequest");
emitKotlin(DecideResponseSchema, "DecideResponse");
emitKotlin(DecideBatchRequestSchema, "DecideBatchRequest");
emitKotlin(DecideBatchResponseSchema, "DecideBatchResponse");
// card-value: NEVER GENERATED until 2026-09-02. v0.1.44 added pricingDegraded to
// CardValueResponse to fix the Base Set Pikachu no_market_value conflation, was tagged, made
// canonical and bumped across three repos — and could not reach either mobile client.
emitKotlin(CardValueRequestSchema, "CardValueRequest");
emitKotlin(CardValueResponseSchema, "CardValueResponse");
// reprice-flags: the dashboard is T3 web (0011), but "act on a flagged price" is T2 and a
// mobile client following an alert deep-link needs the per-card comparison. Generating a type
// commits no platform to a feature; NOT generating one blocks a lane silently.
emitKotlin(RepricingFlagsResponseSchema, "RepricingFlagsResponse");
emitKotlin(RepricingFlagSchema, "RepricingFlag");
// A standalone enum with no referent inside the contract, so nothing pulled it in: the tokens
// a listing template may contain were declared and reached no client.
emitKotlin(ListingTemplateTokenSchema, "ListingTemplateToken");
emitKotlin(EbayPublishRequestSchema, "EbayPublishRequest");
emitKotlin(EbayPublishSuccessSchema, "EbayPublishSuccess");
emitKotlin(EbayPublishErrorResponseSchema, "EbayPublishErrorResponse");
emitKotlin(RepriceApplyRequestSchema, "RepriceApplyRequest");
emitKotlin(RepriceApplyResponseSchema, "RepriceApplyResponse");
emitKotlin(QuickScanRequestSchema, "QuickScanRequest");
emitKotlin(QuickScanResponseSchema, "QuickScanResponse");

import { assertCoverage } from "./assert-coverage.js";
import * as allContracts from "../src/index.js";
// Runs AFTER every emit, and THROWS — so an unreachable module fails `npm run build` rather
// than being noticed by a lane months later. See assert-coverage.ts for why it discovers the
// surface instead of listing it.
assertCoverage("kotlin", allContracts as unknown as Record<string, unknown>);

const header = `// AUTO-GENERATED by scripts/gen-kotlin-api.ts from src/api/*.ts (Zod schemas) — do not edit by
// hand. Regenerate via \`npm run build\`. See README.md "Releasing a new version".

package com.curio.contracts

import kotlinx.serialization.KSerializer
import kotlinx.serialization.Serializable
import kotlinx.serialization.SerialName
import kotlinx.serialization.descriptors.PrimitiveKind
import kotlinx.serialization.descriptors.PrimitiveSerialDescriptor
import kotlinx.serialization.descriptors.SerialDescriptor
import kotlinx.serialization.encoding.Decoder
import kotlinx.serialization.encoding.Encoder
import kotlinx.serialization.SerializationException
import kotlinx.serialization.descriptors.buildClassSerialDescriptor
import kotlinx.serialization.json.JsonDecoder
import kotlinx.serialization.json.JsonElement
import kotlinx.serialization.json.JsonEncoder
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.contentOrNull
import kotlinx.serialization.json.jsonObject
import kotlinx.serialization.json.jsonPrimitive

`;

const out = header + flush() + "\n";
const outDir = process.env.CURIO_CONTRACTS_KOTLIN_OUT_DIR ?? join(root, "src/main/kotlin/com/curio/contracts");
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "APITypes.kt"), out);
console.log(`Wrote ${join(outDir, "APITypes.kt")}`);
