import { NextResponse } from "next/server";
import { ModelValidationError } from "./validators";

export { ExperimentModel, EXPERIMENT_SCHEMA_SPEC, EXPERIMENT_COLLECTION } from "./ExperimentModel";
export {
  RawMaterialModel,
  RAW_MATERIAL_SCHEMA_SPEC,
  RAW_MATERIAL_COLLECTION,
  RAW_MATERIAL_CATEGORIES,
} from "./RawMaterialModel";
export {
  CommercialColorantModel,
  COMMERCIAL_COLORANT_SCHEMA_SPEC,
  COMMERCIAL_COLORANT_COLLECTION,
  COMMERCIAL_COLOR_FAMILIES,
} from "./CommercialColorantModel";
export {
  MaterialPriceModel,
  MATERIAL_PRICE_SCHEMA_SPEC,
  MATERIAL_PRICE_COLLECTION,
} from "./MaterialPriceModel";
export {
  ViscoQcRunModel,
  VISCOQC_RUN_SCHEMA_SPEC,
  VISCOQC_RUN_COLLECTION,
} from "./ViscoQcRunModel";
export { ModelValidationError } from "./validators";

export function modelErrorResponse(err: unknown, fallbackMessage: string): NextResponse {
  if (err instanceof ModelValidationError) {
    return NextResponse.json(
      { error: err.message, issues: err.issues },
      { status: err.status }
    );
  }
  const message = err instanceof Error ? err.message : fallbackMessage;
  return NextResponse.json({ error: message }, { status: 500 });
}
