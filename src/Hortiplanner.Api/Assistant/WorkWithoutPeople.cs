using System.Text.Json;
using System.Text.Json.Nodes;
using Hortiplanner.Api.Passports;

namespace Hortiplanner.Api.Assistant;

/// <summary>
/// The details of recorded work as the assistant is sent them. People's names stay in the nursery: who told APHA and
/// which inspector gave an instruction are left out, and what was said is kept.
/// </summary>
internal static class WorkWithoutPeople
{
    // The IDs of the batches mean nothing to the model, which is told which plants they are.
    private static readonly string[] LeftOut = ["reportedBy", "batches"];

    public static JsonNode? Describe(JsonElement details)
    {
        if (details.ValueKind != JsonValueKind.Object || JsonObject.Create(details.Clone()) is not { } kept)
        {
            return JsonNode.Parse(details.GetRawText());
        }

        if (kept.ContainsKey("reportedBy"))
        {
            kept["findings"] = PassportRegisterEndpoints.AphaReportWithoutNames(details);
        }

        foreach (var name in LeftOut)
        {
            kept.Remove(name);
        }

        if (kept["inspectorInstruction"] is JsonObject instruction)
        {
            instruction.Remove("who");
        }

        return kept;
    }
}
