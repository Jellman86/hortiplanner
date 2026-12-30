using System.Text.Json;
using Hortiplanner.Api.Assistant;
using Hortiplanner.Api.Data;
using Hortiplanner.Api.Mcp;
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
        Assert.NotEmpty(AssistantHelpDocs.Search("check plants pests", "health-check", isOwner: false, []));
        Assert.NotEmpty(AssistantHelpDocs.Search("lifecycle bench", "daily-work", isOwner: true, []));
        Assert.Contains(AssistantHelpDocs.Search("what's growing in a place, open in production", "daily-work", isOwner: false, []), match => match.Content.Contains("Open in Production", StringComparison.Ordinal));
        Assert.NotEmpty(AssistantHelpDocs.Search("own-saved seed parent batch", "purchases-and-seed-stock", isOwner: true, []));
        Assert.NotEmpty(AssistantHelpDocs.Search("display or seed saving personal use garden bed", "daily-work", isOwner: true, []));
        Assert.NotEmpty(AssistantHelpDocs.Search("own-saved seed received passport", "passports", isOwner: true, []));
        Assert.Contains(AssistantHelpDocs.Search("where are label rolls in settings", "overview", isOwner: true, []), match => match.Content.Contains("Label rolls", StringComparison.Ordinal));
        Assert.Contains(AssistantHelpDocs.Search("adjust and test darkness sweep", "printing-and-costs", isOwner: true, []), match => match.Content.Contains("Save darkness and speed for this roll", StringComparison.Ordinal));
        Assert.Contains(AssistantHelpDocs.Search("Brother TJ-4020TN ZPL tear mode", "printing-and-costs", isOwner: true, []), match => match.Content.Contains("Brother TJ-4020TN", StringComparison.Ordinal));
        Assert.Contains(AssistantHelpDocs.Search("change wrong plant photo", "plant-photos", isOwner: false, []), match => match.Content.Contains("Change photo", StringComparison.Ordinal) && match.Content.Contains("Hide wrong photo", StringComparison.Ordinal));
        Assert.Contains(AssistantHelpDocs.Search("offline queue photo try again discard photo", "daily-work", isOwner: false, []), match => match.Content.Contains("Try again", StringComparison.Ordinal) && match.Content.Contains("Discard photo", StringComparison.Ordinal));
        Assert.Contains(AssistantHelpDocs.Search("write up earlier day recording for dated yesterday move trays", "daily-work", isOwner: false, []), match => match.Content.Contains("dated yesterday", StringComparison.Ordinal) && match.Content.Contains("Move trays", StringComparison.Ordinal));
        Assert.Contains(AssistantHelpDocs.Search("get your nursery ready card setup steps", "running-the-nursery", isOwner: true, []), match => match.Content.Contains("Get your nursery ready", StringComparison.Ordinal));
        Assert.Contains(AssistantHelpDocs.Search("finish with this tray size prick out", "daily-work", isOwner: false, []), match => match.Content.Contains("Finish with this tray size", StringComparison.Ordinal));
        Assert.Contains(AssistantHelpDocs.Search("updates in the background new version reopen hortiplanner", "daily-work", isOwner: false, []), match => match.Content.Contains("Reopen Hortiplanner", StringComparison.Ordinal) && match.Content.Contains("Save what you're doing before you reload.", StringComparison.Ordinal));
    }

    [Fact]
    public void Help_doc_search_filters_by_role_and_enabled_features()
    {
        var staffMatches = AssistantHelpDocs.Search("money invoices purchases api token email alerts", topic: null, isOwner: false, []);
        Assert.DoesNotContain(staffMatches, match =>
            match.Topic is "configuration" || match.Heading.Contains("Money", StringComparison.OrdinalIgnoreCase) || match.Heading.Contains("Email", StringComparison.OrdinalIgnoreCase));

        var withoutPassports = AssistantHelpDocs.Search("plant passport consignments", topic: null, isOwner: true, [NurseryFeature.Passports]);
        Assert.DoesNotContain(withoutPassports, match => string.Equals(match.Topic, "passports", StringComparison.Ordinal));

        var withoutPurchases = AssistantHelpDocs.Search("purchase supplier bill invoice", topic: "purchases-and-seed-stock", isOwner: true, [NurseryFeature.Purchases]);
        Assert.DoesNotContain(withoutPurchases, match =>
            match.Heading.Contains("supplier's invoice", StringComparison.OrdinalIgnoreCase)
            || match.Heading.Contains("an invoice", StringComparison.OrdinalIgnoreCase));

        // Consumables work without Supplier invoices, so turning Purchases off leaves them there for the owner.
        Assert.Contains(
            AssistantHelpDocs.Search("Keep track of compost, labels and other supplies", topic: "purchases-and-seed-stock", isOwner: true, [NurseryFeature.Purchases]),
            match => string.Equals(match.Heading, "Keep track of compost, labels and other supplies", StringComparison.Ordinal));

        // DOCS-08: disabling Assistant hides the Ask Hortiplanner guide section.
        var withoutAssistant = AssistantHelpDocs.Search("Ask Hortiplanner Ctrl+J panel", topic: "daily-work", isOwner: true, [NurseryFeature.Assistant]);
        Assert.DoesNotContain(withoutAssistant, match =>
            string.Equals(match.Heading, "Ask Hortiplanner", StringComparison.Ordinal));
    }

    /// <summary>
    /// Fails when a guide gains or renames a heading and nobody has said who may see it, and when the list keeps a
    /// heading that has gone from the guides.
    /// </summary>
    [Fact]
    public void Every_heading_in_the_guides_says_who_may_see_it()
    {
        var inGuides = AssistantHelpDocs.AllSections.Select(section => (section.Topic, section.Heading)).ToHashSet();
        var classified = AssistantHelpDocs.Visibility.Keys.ToHashSet();

        Assert.Empty(inGuides.Except(classified).Select(key => $"Not classified in AssistantHelpDocs.Visibility: {key.Topic}, {key.Heading}"));
        Assert.Empty(classified.Except(inGuides).Select(key => $"No longer in the guides: {key.Topic}, {key.Heading}"));
    }

    [Fact]
    public void A_heading_nobody_has_classified_is_kept_from_staff()
    {
        const string guide = """
            # Everyday work

            This guide is for everyone.

            ## A heading added yesterday

            It has some words in it.
            """;

        var sections = AssistantHelpDocs.ParseDocument("daily-work", guide);

        Assert.False(Assert.Single(sections, section => string.Equals(section.Heading, "Everyday work", StringComparison.Ordinal)).OwnerOnly);
        Assert.True(Assert.Single(sections, section => string.Equals(section.Heading, "A heading added yesterday", StringComparison.Ordinal)).OwnerOnly);
    }

    /// <summary>DOCS-01: asking for an owner's section by its own name never brings it up for staff.</summary>
    [Fact]
    public void Staff_never_get_a_section_meant_for_the_owner()
    {
        var ownerOnly = AssistantHelpDocs.AllSections.Where(section => section.OwnerOnly).ToList();
        Assert.Contains(ownerOnly, section => string.Equals(section.Heading, "If you put in the same invoice twice", StringComparison.Ordinal));
        Assert.Contains(ownerOnly, section => string.Equals(section.Heading, "Things that aren't for the nursery", StringComparison.Ordinal));
        Assert.Contains(ownerOnly, section => string.Equals(section.Heading, "When a delivery of pots arrives", StringComparison.Ordinal));
        Assert.Contains(ownerOnly, section => string.Equals(section.Heading, "Keep track of compost, labels and other supplies", StringComparison.Ordinal));

        foreach (var section in ownerOnly)
        {
            foreach (var topic in new[] { section.Topic, null })
            {
                Assert.DoesNotContain(
                    AssistantHelpDocs.Search(section.Heading, topic, isOwner: false, []),
                    match => string.Equals(match.Topic, section.Topic, StringComparison.Ordinal) && string.Equals(match.Heading, section.Heading, StringComparison.Ordinal));
            }
        }
    }

    /// <summary>Staff see one section of the owner's guide, so their question about the bell is answered from another guide.</summary>
    [Fact]
    public void A_topic_with_little_to_show_is_filled_up_from_the_other_guides()
    {
        var matches = AssistantHelpDocs.Search("what does the bell show", "running-the-nursery", isOwner: false, []);

        Assert.Contains(matches, match => !string.Equals(match.Topic, "running-the-nursery", StringComparison.Ordinal)
            && match.Content.Contains("bell", StringComparison.OrdinalIgnoreCase));
    }

    [Fact]
    public void A_section_goes_when_a_feature_it_needs_is_turned_off()
    {
        foreach (var section in AssistantHelpDocs.AllSections.Where(section => section.RequiredFeatures.Count > 0))
        {
            Assert.Contains(AssistantHelpDocs.Search(section.Heading, section.Topic, isOwner: true, []), match => string.Equals(match.Heading, section.Heading, StringComparison.Ordinal));

            foreach (var feature in section.RequiredFeatures)
            {
                Assert.DoesNotContain(AssistantHelpDocs.Search(section.Heading, section.Topic, isOwner: true, [feature]), match => string.Equals(match.Heading, section.Heading, StringComparison.Ordinal));
            }
        }
    }

    /// <summary>A longer section would be cut short before Ask Hortiplanner reads it.</summary>
    [Fact]
    public void No_section_is_too_long_for_Ask_Hortiplanner_to_read_whole() =>
        Assert.Empty(AssistantHelpDocs.AllSections
            .Where(section => section.Body.Length >= AssistantHelpDocs.MaxSectionBodyLength - 200)
            .Select(section => $"{section.Topic}, {section.Heading}: {section.Body.Length} characters"));

    [Fact]
    public void Embedded_help_docs_have_no_duplicate_stub_sections()
    {
        var duplicates = AssistantHelpDocs.AllSections
            .GroupBy(section => section.Heading, StringComparer.OrdinalIgnoreCase)
            .Where(group => group.Count() > 1)
            .Select(group => group.Key)
            .ToList();

        Assert.Empty(duplicates);
        Assert.Contains(
            AssistantHelpDocs.Search("Packet photos Make main picture Read this photo", "purchases-and-seed-stock", isOwner: false, []),
            match => string.Equals(match.Heading, "Packet photos", StringComparison.Ordinal)
                && match.Content.Contains("Read this photo", StringComparison.Ordinal));
        Assert.Contains(
            AssistantHelpDocs.Search("Seed stores and boxes Seed kept here", "running-the-nursery", isOwner: true, []),
            match => string.Equals(match.Heading, "Seed stores and boxes", StringComparison.Ordinal)
                && match.Content.Contains("Seed kept here", StringComparison.Ordinal));
        // Only the owner can add places, so staff are shown how to put seed away instead.
        Assert.DoesNotContain(
            AssistantHelpDocs.Search("Seed stores and boxes Seed kept here", "running-the-nursery", isOwner: false, []),
            match => string.Equals(match.Heading, "Seed stores and boxes", StringComparison.Ordinal));
        Assert.Contains(
            AssistantHelpDocs.Search("put seed away in a box", "purchases-and-seed-stock", isOwner: false, []),
            match => string.Equals(match.Heading, "Put seed away in a box", StringComparison.Ordinal));
    }

    [Fact]
    public void Mcp_list_lifecycles_gapsOnly_description_matches_provenance_gaps_only()
    {
        var tool = McpToolCatalog.Find("list_lifecycles");
        Assert.NotNull(tool);
        var schemaJson = JsonSerializer.Serialize(tool.InputSchema);
        using var doc = JsonDocument.Parse(schemaJson);
        var description = doc.RootElement
            .GetProperty("properties")
            .GetProperty("gapsOnly")
            .GetProperty("description")
            .GetString();

        Assert.NotNull(description);
        Assert.DoesNotContain("cost gap", description, StringComparison.OrdinalIgnoreCase);
        Assert.Contains("provenance", description, StringComparison.OrdinalIgnoreCase);
    }
}
