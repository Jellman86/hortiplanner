using Hortiplanner.Api.Assistant;
using Hortiplanner.Api.Data;
using Xunit;

namespace Hortiplanner.Tests;

public sealed class AssistantHelpDocsTests
{
    [Fact]
    public void Embedded_help_docs_load_without_em_dashes_and_answer_key_topics()
    {
        var sections = AssistantHelpDocs.AllSections;
        Assert.NotEmpty(sections);
        Assert.All(sections, section =>
        {
            Assert.DoesNotContain("\u2014", section.Heading, StringComparison.Ordinal);
            Assert.DoesNotContain("\u2014", section.Body, StringComparison.Ordinal);
            Assert.DoesNotContain("$1", section.Heading, StringComparison.Ordinal);
            Assert.DoesNotContain("$1", section.Body, StringComparison.Ordinal);
        });

        Assert.NotEmpty(AssistantHelpDocs.Search("plant passport issue", "passports", isOwner: true, []));
        Assert.NotEmpty(AssistantHelpDocs.Search("seed store packet", "seed-store", isOwner: true, []));
        Assert.NotEmpty(AssistantHelpDocs.Search("production lifecycle timeline", "daily-work", isOwner: true, []));
        Assert.NotEmpty(AssistantHelpDocs.Search("money ledger profit", "money", isOwner: true, []));
        Assert.NotEmpty(AssistantHelpDocs.Search("MCP token API access", "configuration", isOwner: true, []));
        Assert.NotEmpty(AssistantHelpDocs.Search("inspection readiness", "passports", isOwner: true, []));
        Assert.NotEmpty(AssistantHelpDocs.Search("email alerts smtp", "email", isOwner: true, []));
        Assert.NotEmpty(AssistantHelpDocs.Search("missing details bell", "daily-work", isOwner: true, []));
        Assert.NotEmpty(AssistantHelpDocs.Search("start something new", "new-menu", isOwner: false, []));
        Assert.NotEmpty(AssistantHelpDocs.Search("where are you checking", "health-check", isOwner: false, []));
        Assert.NotEmpty(AssistantHelpDocs.Search("lifecycle bench", "daily-work", isOwner: true, []));
        Assert.Contains(AssistantHelpDocs.Search("what's growing in a place, open in production", "daily-work", isOwner: false, []), match => match.Content.Contains("Open in Production", StringComparison.Ordinal));
        Assert.NotEmpty(AssistantHelpDocs.Search("own-saved seed parent batch", "purchases-and-seed-stock", isOwner: true, []));
        Assert.NotEmpty(AssistantHelpDocs.Search("display or seed saving personal use garden bed", "daily-work", isOwner: true, []));
        Assert.NotEmpty(AssistantHelpDocs.Search("own-saved seed received passport", "passports", isOwner: true, []));
        Assert.Contains(AssistantHelpDocs.Search("where are label rolls in settings", "overview", isOwner: true, []), match => match.Content.Contains("Label rolls", StringComparison.Ordinal));
        Assert.Contains(AssistantHelpDocs.Search("adjust and test darkness sweep", "printing-and-costs", isOwner: true, []), match => match.Content.Contains("Save darkness and speed for this roll", StringComparison.Ordinal));
        Assert.Contains(AssistantHelpDocs.Search("change wrong plant photo", "plant-photos", isOwner: false, []), match => match.Content.Contains("Change photo", StringComparison.Ordinal) && match.Content.Contains("Hide wrong photo", StringComparison.Ordinal));
    }

    [Fact]
    public void Help_doc_search_filters_by_role_and_enabled_features()
    {
        var staffMatches = AssistantHelpDocs.Search("money invoices purchases api token email alerts", topic: null, isOwner: false, []);
        Assert.DoesNotContain(staffMatches, match =>
            match.Topic is "configuration" || match.Heading.Contains("Money", StringComparison.OrdinalIgnoreCase) || match.Heading.Contains("Email", StringComparison.OrdinalIgnoreCase));

        var withoutPassports = AssistantHelpDocs.Search("plant passport consignments", topic: null, isOwner: true, [NurseryFeature.Passports]);
        Assert.DoesNotContain(withoutPassports, match => string.Equals(match.Topic, "passports", StringComparison.Ordinal));

        var withoutPurchases = AssistantHelpDocs.Search("purchase supplier bill", topic: "purchases-and-seed-stock", isOwner: true, [NurseryFeature.Purchases]);
        Assert.DoesNotContain(withoutPurchases, match =>
            match.Heading.Contains("Recording a purchase", StringComparison.OrdinalIgnoreCase));
    }
}
