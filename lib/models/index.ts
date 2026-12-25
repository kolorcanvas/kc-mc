import { NextResponse } from "next/server";
import { ModelValidationError } from "./validators";

export { ExperimentModel, EXPERIMENT_SCHEMA_SPEC, EXPERIMENT_COLLECTION } from "./ExperimentModel";
export {
  RawMaterialModel,
  RAW_MATERIAL_SCHEMA_SPEC,
  RAW_MATERIAL_COLLECTION,
  RAW_MATERIAL_CATEGORIES,
} from "./RawMaterialModel";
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
