using System.Reflection;
using System.Text;
using System.Text.RegularExpressions;
using Hortiplanner.Api.Data;

namespace Hortiplanner.Api.Assistant;

/// <summary>
/// Loads the nursery guide markdown files embedded in the assembly, strips HTML and image markup, and searches
/// relevant sections for Ask Hortiplanner's <c>product_help</c> tool while respecting role and feature visibility.
/// </summary>
internal static partial class AssistantHelpDocs
{
    private const int MaxSectionBodyLength = 4000;
    private const int MaxMatches = 3;

    private static readonly Lazy<IReadOnlyList<HelpSection>> CachedSections = new(LoadAllSections);

    private static readonly HashSet<string> StopWords = new(StringComparer.OrdinalIgnoreCase)
    {
        "a", "an", "and", "are", "as", "at", "be", "by", "can", "do", "does", "for", "from", "how",
        "i", "in", "into", "is", "it", "me", "my", "of", "on", "or", "should", "the", "this", "to",
        "use", "what", "when", "where", "which", "who", "why", "with", "you", "your",
    };

    private static readonly Dictionary<string, string> TopicAliases = new(StringComparer.OrdinalIgnoreCase)
    {
        ["overview"] = "overview",
        ["index"] = "overview",
        ["navigation"] = "overview",
        ["daily-work"] = "daily-work",
        ["new-menu"] = "daily-work",
        ["ask"] = "daily-work",
        ["assistant"] = "daily-work",
        ["production"] = "daily-work",
        ["plants"] = "daily-work",
        ["plant-photos"] = "daily-work",
        ["trays"] = "daily-work",
        ["batches"] = "daily-work",
        ["purchases-and-seed-stock"] = "purchases-and-seed-stock",
        ["pot-deliveries"] = "purchases-and-seed-stock",
        ["consumables"] = "purchases-and-seed-stock",
        ["seed-stock"] = "purchases-and-seed-stock",
        ["packet-photos"] = "purchases-and-seed-stock",
        ["seed-box"] = "purchases-and-seed-stock",
        ["seed-store"] = "purchases-and-seed-stock",
        ["purchases"] = "purchases-and-seed-stock",
        ["buying"] = "purchases-and-seed-stock",
        ["suppliers"] = "purchases-and-seed-stock",
        ["passports"] = "passports",
        ["plant-passports"] = "passports",
        ["plant-health"] = "passports",
        ["health-check"] = "passports",
        ["inspection"] = "passports",
        ["consignments"] = "passports",
        ["printing-and-costs"] = "printing-and-costs",
        ["printing"] = "printing-and-costs",
        ["labels"] = "printing-and-costs",
        ["printers"] = "printing-and-costs",
        ["label-rolls"] = "printing-and-costs",
        ["costs"] = "printing-and-costs",
        ["money"] = "printing-and-costs",
        ["figures"] = "printing-and-costs",
        ["selling"] = "printing-and-costs",
        ["invoices"] = "printing-and-costs",
        ["backups"] = "printing-and-costs",
        ["configuration"] = "configuration",
        ["settings"] = "configuration",
        ["setup"] = "configuration",
        ["email"] = "configuration",
        ["api"] = "configuration",
        ["mcp"] = "configuration",
        ["alerts"] = "daily-work",
        ["resolve"] = "daily-work",
        ["needs"] = "daily-work",
    };

    internal static IReadOnlyList<HelpSection> AllSections => CachedSections.Value;

    internal static IReadOnlyList<HelpSectionMatch> Search(
        string query,
        string? topic,
        bool isOwner,
        IReadOnlyCollection<NurseryFeature> featuresOff)
    {
        var visible = CachedSections.Value
            .Where(section => (!section.OwnerOnly || isOwner)
                && !section.RequiredFeatures.Any(featuresOff.Contains))
            .ToList();

        var resolvedTopic = !string.IsNullOrWhiteSpace(topic) && TopicAliases.TryGetValue(topic.Trim(), out var mapped)
            ? mapped
            : null;

        if (resolvedTopic is not null)
        {
            var scoped = visible.Where(section => string.Equals(section.Topic, resolvedTopic, StringComparison.Ordinal)).ToList();
            if (scoped.Count > 0)
            {
                visible = scoped;
            }
        }

        var trimmed = query.Trim();
        if (trimmed.Length == 0)
        {
            return visible
                .Take(MaxMatches)
                .Select(section => new HelpSectionMatch(section.Topic, section.DocumentTitle, section.Heading, section.Body))
                .ToList();
        }

        var rawTerms = TokenPattern().Matches(trimmed)
            .Select(match => match.Value.ToLowerInvariant())
            .Distinct(StringComparer.Ordinal)
            .ToList();
        var meaningful = rawTerms.Where(term => term.Length >= 2 && !StopWords.Contains(term)).ToList();
        var terms = meaningful.Count > 0 ? meaningful : rawTerms;

        var scored = visible
            .Select(section => (Section: section, Score: ScoreSection(section, trimmed, terms, resolvedTopic)))
            .Where(item => item.Score > 0)
            .OrderByDescending(item => item.Score)
            .ThenBy(item => item.Section.Order)
            .Take(MaxMatches)
            .Select(item => new HelpSectionMatch(item.Section.Topic, item.Section.DocumentTitle, item.Section.Heading, item.Section.Body))
            .ToList();

        if (scored.Count == 0 && resolvedTopic is not null)
        {
            return visible
                .Take(MaxMatches)
                .Select(section => new HelpSectionMatch(section.Topic, section.DocumentTitle, section.Heading, section.Body))
                .ToList();
        }

        return scored;
    }

    private static int ScoreSection(HelpSection section, string phrase, List<string> terms, string? resolvedTopic)
    {
        var score = 0;

        if (resolvedTopic is not null && string.Equals(section.Topic, resolvedTopic, StringComparison.Ordinal))
        {
            score += 4;
        }

        if (phrase.Length >= 3)
        {
            if (section.Heading.Contains(phrase, StringComparison.OrdinalIgnoreCase))
            {
                score += 24;
            }

            if (section.Body.Contains(phrase, StringComparison.OrdinalIgnoreCase))
            {
                score += 12;
            }
        }

        var matchedTerms = 0;
        foreach (var term in terms)
        {
            var termMatched = false;

            if (section.Heading.Contains(term, StringComparison.OrdinalIgnoreCase))
            {
                score += 10;
                termMatched = true;
            }

            if (section.DocumentTitle.Contains(term, StringComparison.OrdinalIgnoreCase))
            {
                score += 4;
                termMatched = true;
            }

            if (section.Body.Contains(term, StringComparison.OrdinalIgnoreCase))
            {
                score += 3;
                termMatched = true;
            }

            if (termMatched)
            {
                matchedTerms++;
            }
        }

        if (terms.Count > 1 && matchedTerms == terms.Count)
        {
            score += 8;
        }

        return score;
    }

    private static List<HelpSection> LoadAllSections()
    {
        var assembly = typeof(AssistantHelpDocs).Assembly;
        var names = assembly.GetManifestResourceNames()
            .Where(name => name.StartsWith("HelpDocs.", StringComparison.Ordinal))
            .OrderBy(name => name, StringComparer.Ordinal)
            .ToList();

        var sections = new List<HelpSection>();
        var order = 0;
        sections.Add(new HelpSection("purchases-and-seed-stock", "Seed stock", "Packet photos",
            "In Add seed stock, keep the photo when using its details. Retry photo saves the picture without adding another entry. Open a saved photo to choose Make main picture, or Read this photo and review suggestions before choosing Fill in missing details. The main packet photo takes priority over a plant photo or species picture. Reading a packet can fill a missing sow-by date, seed count per packet, packet wording or lot reference. The owner or the person who added a picture can remove it.", false, [])
        { Order = order++ });

        sections.Add(new HelpSection("purchases-and-seed-stock", "Seed stock", "Seed stores and boxes",
            "A seed box belongs in a seed store or another box. Scan a place label to find seed there and in every box inside it. Choose Group by Box, Type of plant, Supplier or Nothing in List or Cards. More offers Put in a box for one entry. Tick entries and choose Put away to move up to 500 together. The owner can add a box before confirming. Move any remaining seed before you stop using the place.", false, [])
        { Order = order++ });

        foreach (var resourceName in names)
        {
            using var stream = assembly.GetManifestResourceStream(resourceName);
            if (stream is null)
            {
                continue;
            }

            using var reader = new StreamReader(stream, Encoding.UTF8);
            var markdown = reader.ReadToEnd();
            var topic = TopicForResource(resourceName);

            foreach (var parsed in ParseDocument(topic, markdown))
            {
                sections.Add(parsed with { Order = order++ });
            }
        }

        return sections;
    }

    private static string TopicForResource(string resourceName) => resourceName switch
    {
        "HelpDocs.index.md" => "overview",
        "HelpDocs.usage.daily-work.md" => "daily-work",
        "HelpDocs.usage.purchases-and-seed-stock.md" => "purchases-and-seed-stock",
        "HelpDocs.usage.plant-passports.md" => "passports",
        "HelpDocs.usage.printing-and-costs.md" => "printing-and-costs",
        "HelpDocs.setup.configuration.md" => "configuration",
        _ => resourceName["HelpDocs.".Length..],
    };

    private static List<HelpSection> ParseDocument(string topic, string markdown)
    {
        var lines = markdown.Replace("\r\n", "\n", StringComparison.Ordinal).Replace('\r', '\n').Split('\n');
        var docTitle = string.Empty;
        var currentHeading = string.Empty;
        var buffer = new List<string>();
        var sections = new List<HelpSection>();
        var inCodeFence = false;

        void Flush()
        {
            var body = CleanBody(string.Join('\n', buffer));
            buffer.Clear();

            if (body.Length == 0)
            {
                return;
            }

            var heading = string.IsNullOrEmpty(currentHeading) ? docTitle : currentHeading;
            if (string.IsNullOrEmpty(heading))
            {
                heading = topic;
            }

            var (ownerOnly, features) = ClassifyVisibility(topic, heading);
            sections.Add(new HelpSection(topic, docTitle, heading, Truncate(body, MaxSectionBodyLength), ownerOnly, features));
        }

        foreach (var rawLine in lines)
        {
            var trimmed = rawLine.Trim();
            if (trimmed.StartsWith("```", StringComparison.Ordinal))
            {
                inCodeFence = !inCodeFence;
                buffer.Add(rawLine);
                continue;
            }

            if (!inCodeFence && trimmed.StartsWith("# ", StringComparison.Ordinal) && string.IsNullOrEmpty(docTitle))
            {
                docTitle = CleanInline(trimmed[2..]);
                currentHeading = docTitle;
                continue;
            }

            if (!inCodeFence && (trimmed.StartsWith("## ", StringComparison.Ordinal) || trimmed.StartsWith("### ", StringComparison.Ordinal)))
            {
                Flush();
                var marker = trimmed.StartsWith("### ", StringComparison.Ordinal) ? 4 : 3;
                currentHeading = CleanInline(trimmed[marker..]);
                continue;
            }

            buffer.Add(rawLine);
        }

        Flush();
        return sections;
    }

    private static (bool OwnerOnly, IReadOnlyList<NurseryFeature> RequiredFeatures) ClassifyVisibility(string topic, string heading) =>
        topic switch
        {
            "overview" => (false, []),
            "daily-work" => (false, []),
            "purchases-and-seed-stock" => heading switch
            {
                "Managing suppliers" => (true, []),
                "Recording a purchase" or "Reading supplier invoices automatically" or "Viewing, editing, and re-reading a saved purchase" => (true, [NurseryFeature.Purchases]),
                "Optional AI invoice reading" => (true, [NurseryFeature.Purchases, NurseryFeature.Assistant]),
                _ => (false, []),
            },
            "passports" => heading switch
            {
                "Consignments and packages" or "Tracing and the Plant health register" or "Inspection readiness" => (true, [NurseryFeature.Passports]),
                _ => (false, [NurseryFeature.Passports]),
            },
            "printing-and-costs" => heading switch
            {
                "Printing labels, bench cards, and place signs" => (false, []),
                "Batch costing and Costs to fill in" => (true, [NurseryFeature.Costs]),
                _ => (true, []),
            },
            "configuration" => heading switch
            {
                "Personal preferences" => (false, []),
                "Optional AI assistant, packet reading, and invoice reading" => (true, [NurseryFeature.Assistant]),
                _ => (true, []),
            },
            _ => (false, []),
        };

    private static string CleanBody(string raw)
    {
        var text = MarkdownImagePattern().Replace(raw, string.Empty);
        text = HtmlTagPattern().Replace(text, string.Empty);
        text = MarkdownLinkPattern().Replace(text, "${label}");
        text = AlertMarkerPattern().Replace(text, string.Empty);
        text = text.Replace("\u2014", "-", StringComparison.Ordinal);

        var cleanedLines = new List<string>();
        foreach (var tidy in text.Split('\n').Select(CleanBodyLine))
        {
            // Skip Markdown table separator rows while keeping table content readable.
            if (TableSeparatorPattern().IsMatch(tidy))
            {
                continue;
            }

            if (tidy.Length == 0 && cleanedLines.Count > 0 && cleanedLines[^1].Length == 0)
            {
                continue;
            }

            cleanedLines.Add(tidy);
        }

        return string.Join('\n', cleanedLines).Trim();
    }

    private static string CleanBodyLine(string line)
    {
        var tidy = line.TrimEnd();
        if (tidy.StartsWith("> ", StringComparison.Ordinal))
        {
            return tidy[2..].TrimStart();
        }

        return string.Equals(tidy, ">", StringComparison.Ordinal) ? string.Empty : tidy;
    }

    private static string CleanInline(string heading)
    {
        var text = MarkdownLinkPattern().Replace(heading, "${label}");
        text = HtmlTagPattern().Replace(text, string.Empty);
        return text.Replace("**", string.Empty, StringComparison.Ordinal).Trim();
    }

    private static string Truncate(string text, int maxLength)
    {
        if (text.Length <= maxLength)
        {
            return text;
        }

        var cut = text[..maxLength];
        var newline = cut.LastIndexOf('\n');
        if (newline > maxLength / 2)
        {
            return cut[..newline].TrimEnd();
        }

        var space = cut.LastIndexOf(' ');
        return $"{(space > maxLength / 2 ? cut[..space] : cut).TrimEnd()}...";
    }

    [GeneratedRegex(@"!\[[^\]]*\]\([^)]*\)", RegexOptions.CultureInvariant, matchTimeoutMilliseconds: 100)]
    private static partial Regex MarkdownImagePattern();

    [GeneratedRegex(@"<[^>]+>", RegexOptions.CultureInvariant, matchTimeoutMilliseconds: 100)]
    private static partial Regex HtmlTagPattern();

    [GeneratedRegex(@"\[(?<label>[^\]]+)\]\([^)]*\)", RegexOptions.ExplicitCapture | RegexOptions.CultureInvariant, matchTimeoutMilliseconds: 100)]
    private static partial Regex MarkdownLinkPattern();

    [GeneratedRegex(@"^\s*>\s*\[![A-Z]+\]\s*$", RegexOptions.Multiline | RegexOptions.CultureInvariant, matchTimeoutMilliseconds: 100)]
    private static partial Regex AlertMarkerPattern();

    [GeneratedRegex(@"^\|\s*[-:]+\s*(\|\s*[-:]+\s*)+\|?$", RegexOptions.ExplicitCapture | RegexOptions.CultureInvariant, matchTimeoutMilliseconds: 100)]
    private static partial Regex TableSeparatorPattern();

    [GeneratedRegex(@"[A-Za-z0-9']+", RegexOptions.CultureInvariant, matchTimeoutMilliseconds: 100)]
    private static partial Regex TokenPattern();

    internal sealed record HelpSection(
        string Topic,
        string DocumentTitle,
        string Heading,
        string Body,
        bool OwnerOnly,
        IReadOnlyList<NurseryFeature> RequiredFeatures)
    {
        public int Order { get; init; }
    }

    internal sealed record HelpSectionMatch(string Topic, string Document, string Heading, string Content);
}
