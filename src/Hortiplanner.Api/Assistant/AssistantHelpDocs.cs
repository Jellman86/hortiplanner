using System.Reflection;
using System.Text;
using System.Text.RegularExpressions;
using Hortiplanner.Api.Data;
using Hortiplanner.Api.Operations;

namespace Hortiplanner.Api.Assistant;

/// <summary>
/// Loads the nursery guide markdown files embedded in the assembly, strips HTML and image markup, and searches
/// relevant sections for Ask Hortiplanner's <c>product_help</c> tool while respecting role and feature visibility.
/// </summary>
internal static partial class AssistantHelpDocs
{
    internal const int MaxSectionBodyLength = 4000;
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
        ["where-we-stand"] = "passports",
        ["treatments"] = "passports",
        ["pesticides"] = "passports",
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
        ["selling-and-money"] = "selling-and-money",
        ["money"] = "selling-and-money",
        ["figures"] = "selling-and-money",
        ["selling"] = "selling-and-money",
        ["invoices"] = "selling-and-money",
        ["customers"] = "selling-and-money",
        ["backups-and-updates"] = "backups-and-updates",
        ["backups"] = "backups-and-updates",
        ["updates"] = "backups-and-updates",
        ["configuration"] = "configuration",
        ["settings"] = "configuration",
        ["setup"] = "configuration",
        ["choosing-a-language"] = "choosing-a-language",
        ["language"] = "choosing-a-language",
        ["languages"] = "choosing-a-language",
        ["translate"] = "choosing-a-language",
        ["translation"] = "choosing-a-language",
        ["email"] = "configuration",
        ["api"] = "configuration",
        ["mcp"] = "configuration",
        ["running-the-nursery"] = "running-the-nursery",
        ["places"] = "running-the-nursery",
        ["jobs"] = "running-the-nursery",
        ["staff"] = "running-the-nursery",
        ["alerts"] = "running-the-nursery",
        ["resolve"] = "running-the-nursery",
        ["needs"] = "running-the-nursery",
    };

    /// <summary>
    /// Every heading in the embedded guides. When a guide gains, loses or renames a heading, change it here too:
    /// AssistantHelpDocsTests checks that the two match.
    /// </summary>
    internal static readonly IReadOnlyDictionary<(string Topic, string Heading), HelpVisibility> Visibility = new Dictionary<(string Topic, string Heading), HelpVisibility>
    {
        [("overview", "Hortiplanner guides")] = Everyone(),
        [("overview", "Which guide do you need?")] = Everyone(),
        [("overview", "Where to find things")] = Everyone(),
        [("overview", "For people who work on Hortiplanner")] = Everyone(),

        [("daily-work", "Everyday work")] = Everyone(),
        [("daily-work", "Finding your way around")] = Everyone(),
        [("daily-work", "Your first morning")] = Everyone(),
        [("daily-work", "Find a tray or place")] = Everyone(),
        [("daily-work", "If the camera won't start")] = Everyone(),
        [("daily-work", "If the label is missing")] = Everyone(),
        [("daily-work", "Start a batch")] = Everyone(),
        [("daily-work", "Sow seed")] = Everyone(),
        [("daily-work", "Take cuttings")] = Everyone(),
        [("daily-work", "Bring in bought plants")] = Everyone(),
        [("daily-work", "Put in plants you're already growing")] = Everyone(),
        [("daily-work", "Record work on a tray")] = Everyone(),
        [("daily-work", "Seed has come up")] = Everyone(),
        [("daily-work", "Prick out or pot on")] = Everyone(),
        [("daily-work", "Use two sizes of tray in one go")] = Everyone(),
        [("daily-work", "Move a tray")] = Everyone(),
        [("daily-work", "Count the plants")] = Everyone(),
        [("daily-work", "Record losses")] = Everyone(),
        [("daily-work", "Mark plants ready to sell")] = Everyone(),
        [("daily-work", "Record a sale from a tray")] = Everyone(NurseryFeature.TraySales),
        [("daily-work", "Record a spray or feed")] = Everyone(),
        [("daily-work", "Write a note or add a photo")] = Everyone(),
        [("daily-work", "Move several trays")] = Everyone(),
        [("daily-work", "Treat several trays")] = Everyone(),
        [("daily-work", "Other jobs on several trays")] = Everyone(),
        [("daily-work", "Check plants for pests and diseases")] = Everyone(NurseryFeature.Passports),
        [("daily-work", "See what needs sorting out")] = Everyone(),
        [("daily-work", "Undo the last thing you did")] = Everyone(),
        [("daily-work", "Do the same thing again")] = Everyone(),
        [("daily-work", "Change a batch's details")] = Everyone(),
        [("daily-work", "Write up work from an earlier day")] = Everyone(),
        [("daily-work", "Working where there's no signal")] = Everyone(),
        [("daily-work", "When a new version is ready")] = Everyone(),
        [("daily-work", "See what you're growing")] = Everyone(),
        [("daily-work", "See what's in a place")] = Everyone(),
        [("daily-work", "Plant photos and growing notes")] = Everyone(),
        [("daily-work", "Ask Hortiplanner")] = Everyone(NurseryFeature.Assistant),

        [("choosing-a-language", "Choosing a language")] = Everyone(),
        [("choosing-a-language", "Change the language")] = Everyone(),
        [("choosing-a-language", "Change it before you sign in")] = Everyone(),
        [("choosing-a-language", "What stays in English")] = Everyone(),
        [("choosing-a-language", "Ask Hortiplanner in your language")] = Everyone(NurseryFeature.Assistant),
        [("choosing-a-language", "If a word looks wrong")] = Everyone(),

        [("running-the-nursery", "Running the nursery")] = OwnerOnly(),
        [("running-the-nursery", "Get your nursery ready")] = OwnerOnly(),
        [("running-the-nursery", "See what needs doing today")] = OwnerOnly(),
        [("running-the-nursery", "Use the bell")] = OwnerOnly(),
        [("running-the-nursery", "Say where a batch came from")] = OwnerOnly(),
        [("running-the-nursery", "Set up your places")] = OwnerOnly(),
        [("running-the-nursery", "Add a place")] = OwnerOnly(),
        [("running-the-nursery", "Print a label for a place")] = Everyone(),
        [("running-the-nursery", "Change a place")] = OwnerOnly(),
        [("running-the-nursery", "Draw your places on a map")] = OwnerOnly(NurseryFeature.PlacesMap),
        [("running-the-nursery", "Seed stores and boxes")] = OwnerOnly(),
        [("running-the-nursery", "Set repeating jobs")] = OwnerOnly(NurseryFeature.Jobs),
        [("running-the-nursery", "Add mother plants")] = OwnerOnly(NurseryFeature.MotherPlants),
        [("running-the-nursery", "Add and change the plants you grow")] = OwnerOnly(),
        [("running-the-nursery", "Add the people who work for you")] = OwnerOnly(),
        [("running-the-nursery", "Invite someone you've already added")] = OwnerOnly(),
        [("running-the-nursery", "Share one phone or tablet")] = OwnerOnly(NurseryFeature.BenchStations),
        [("running-the-nursery", "When someone leaves")] = OwnerOnly(),
        [("running-the-nursery", "Hide what you don't use")] = OwnerOnly(),

        [("purchases-and-seed-stock", "Buying and the Seed store")] = Everyone(),
        [("purchases-and-seed-stock", "Add a supplier's invoice")] = OwnerOnly(NurseryFeature.Purchases),
        [("purchases-and-seed-stock", "If the invoice wasn't read properly")] = OwnerOnly(NurseryFeature.Purchases),
        [("purchases-and-seed-stock", "Check your new seed")] = OwnerOnly(NurseryFeature.Purchases),
        [("purchases-and-seed-stock", "Using AI to read invoices")] = OwnerOnly(NurseryFeature.Purchases, NurseryFeature.Assistant),
        [("purchases-and-seed-stock", "Look at or change an invoice")] = OwnerOnly(NurseryFeature.Purchases),
        [("purchases-and-seed-stock", "Things that aren't for the nursery")] = OwnerOnly(NurseryFeature.Purchases),
        [("purchases-and-seed-stock", "If you put in the same invoice twice")] = OwnerOnly(NurseryFeature.Purchases),
        [("purchases-and-seed-stock", "Add or change a supplier")] = OwnerOnly(),
        [("purchases-and-seed-stock", "Add a seed packet by hand")] = Everyone(),
        [("purchases-and-seed-stock", "Look after the Seed store")] = Everyone(),
        [("purchases-and-seed-stock", "Put seed away in a box")] = Everyone(),
        [("purchases-and-seed-stock", "Say how much seed is left")] = Everyone(),
        [("purchases-and-seed-stock", "Packet photos")] = Everyone(),
        [("purchases-and-seed-stock", "Link seed to its invoice later")] = OwnerOnly(NurseryFeature.Purchases),
        [("purchases-and-seed-stock", "Keep track of pots")] = OwnerOnly(),
        [("purchases-and-seed-stock", "When a delivery of pots arrives")] = OwnerOnly(NurseryFeature.Purchases),
        [("purchases-and-seed-stock", "Keep track of compost, labels and other supplies")] = OwnerOnly(),
        [("purchases-and-seed-stock", "Recording supplies used")] = Everyone(),

        [("passports", "Plant passports and plant health")] = Everyone(NurseryFeature.Passports),
        [("passports", "The words you'll meet")] = Everyone(NurseryFeature.Passports),
        [("passports", "Do you need plant passports?")] = Everyone(NurseryFeature.Passports),
        [("passports", "Set up plant passports")] = OwnerOnly(NurseryFeature.Passports),
        [("passports", "Where we stand")] = OwnerOnly(NurseryFeature.Passports),
        [("passports", "Record a supplier's plant passport")] = Everyone(NurseryFeature.Passports),
        [("passports", "Make a plant passport")] = Everyone(NurseryFeature.Passports),
        [("passports", "For plants from one tray")] = Everyone(NurseryFeature.Passports),
        [("passports", "For an order")] = OwnerOnly(NurseryFeature.Passports),
        [("passports", "Where the plants were grown")] = Everyone(NurseryFeature.Passports),
        [("passports", "If you make a passport by mistake")] = OwnerOnly(NurseryFeature.Passports),
        [("passports", "If the date sent is wrong")] = OwnerOnly(NurseryFeature.Passports),
        [("passports", "If plants left without a passport")] = OwnerOnly(NurseryFeature.Passports),
        [("passports", "If you suspect a serious pest or disease")] = Everyone(NurseryFeature.Passports),
        [("passports", "When the inspector says it's all right")] = OwnerOnly(NurseryFeature.Passports),
        [("passports", "Check your plants regularly")] = Everyone(NurseryFeature.Passports),
        [("passports", "When an inspector visits")] = OwnerOnly(NurseryFeature.Passports),
        [("passports", "Show the plant health register")] = OwnerOnly(NurseryFeature.Passports),
        [("passports", "Follow a batch from start to finish")] = OwnerOnly(NurseryFeature.Passports),
        [("passports", "Show your spray records")] = OwnerOnly(NurseryFeature.Passports),
        [("passports", "Changes planned for 2028")] = OwnerOnly(NurseryFeature.Passports),

        [("printing-and-costs", "Printing labels, and what plants cost")] = Everyone(),
        [("printing-and-costs", "Print labels on an ordinary printer")] = Everyone(),
        [("printing-and-costs", "Print one label")] = Everyone(),
        [("printing-and-costs", "Set up a label printer")] = OwnerOnly(),
        [("printing-and-costs", "Tell Hortiplanner about your label rolls")] = OwnerOnly(),
        [("printing-and-costs", "Choose which printer prints each label")] = OwnerOnly(),
        [("printing-and-costs", "Adjusting and testing a printer")] = OwnerOnly(),
        [("printing-and-costs", "Short labels")] = OwnerOnly(),
        [("printing-and-costs", "When you print and nothing comes out")] = Everyone(),
        [("printing-and-costs", "Change what's on your labels")] = OwnerOnly(),
        [("printing-and-costs", "See what a batch has cost")] = OwnerOnly(NurseryFeature.Costs),
        [("printing-and-costs", "Fill in missing costs")] = OwnerOnly(NurseryFeature.Costs),

        [("selling-and-money", "Selling and money")] = OwnerOnly(),
        [("selling-and-money", "Get ready to write invoices")] = OwnerOnly(NurseryFeature.Invoices),
        [("selling-and-money", "Add a customer")] = OwnerOnly(),
        [("selling-and-money", "Write an invoice")] = OwnerOnly(NurseryFeature.Invoices),
        [("selling-and-money", "When the customer pays")] = OwnerOnly(NurseryFeature.Invoices),
        [("selling-and-money", "If an invoice is wrong")] = OwnerOnly(NurseryFeature.Invoices),
        [("selling-and-money", "Put in the day's takings")] = OwnerOnly(),
        [("selling-and-money", "See how the money is going")] = OwnerOnly(),
        [("selling-and-money", "Send your figures to your accountant")] = OwnerOnly(),
        [("selling-and-money", "See which plants do best")] = OwnerOnly(),
        [("selling-and-money", "Take a copy of your records")] = OwnerOnly(),
        [("selling-and-money", "Bring in a list from a spreadsheet")] = OwnerOnly(),

        [("configuration", "Settings")] = OwnerOnly(),
        [("configuration", "Personal preferences")] = Everyone(),
        [("configuration", "How people sign in")] = OwnerOnly(),
        [("configuration", "Turn parts on or off")] = OwnerOnly(),
        [("configuration", "Email & alerts")] = OwnerOnly(),
        [("configuration", "Connect sensors")] = OwnerOnly(NurseryFeature.Climate),
        [("configuration", "Set up the map")] = OwnerOnly(NurseryFeature.PlacesMap),
        [("configuration", "Ask Hortiplanner and other AI help")] = OwnerOnly(NurseryFeature.Assistant),
        [("configuration", "Settings on the server")] = OwnerOnly(),
        [("configuration", "Settings you need")] = OwnerOnly(),
        [("configuration", "Settings you can add")] = OwnerOnly(),
        [("configuration", "Settings for building it yourself")] = OwnerOnly(),
        [("configuration", "A web address for phones")] = OwnerOnly(),
        [("configuration", "Read scanned invoices and photos")] = OwnerOnly(NurseryFeature.Purchases),
        [("configuration", "API access and MCP server")] = OwnerOnly(),
        [("configuration", "Sign-in limits and security")] = OwnerOnly(),

        [("backups-and-updates", "Backups and updates")] = OwnerOnly(),
        [("backups-and-updates", "Back up every hour")] = OwnerOnly(),
        [("backups-and-updates", "Test a backup")] = OwnerOnly(),
        [("backups-and-updates", "Put a backup back")] = OwnerOnly(),
        [("backups-and-updates", "Update to a new version")] = OwnerOnly(),
    };

    private static HelpVisibility Everyone(params NurseryFeature[] requiredFeatures) => new(OwnerOnly: false, requiredFeatures);

    private static HelpVisibility OwnerOnly(params NurseryFeature[] requiredFeatures) => new(OwnerOnly: true, requiredFeatures);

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

        var scoped = resolvedTopic is null
            ? []
            : visible.Where(section => string.Equals(section.Topic, resolvedTopic, StringComparison.Ordinal)).ToList();

        var trimmed = query.Trim();
        if (trimmed.Length == 0)
        {
            return Matches(scoped.Count > 0 ? scoped : visible);
        }

        var rawTerms = TokenPattern().Matches(trimmed)
            .Select(match => match.Value.ToLowerInvariant())
            .Distinct(StringComparer.Ordinal)
            .ToList();
        var meaningful = rawTerms.Where(term => term.Length >= 2 && !StopWords.Contains(term)).ToList();
        var terms = meaningful.Count > 0 ? meaningful : rawTerms;

        // The topic is only a guess at where the answer is, and staff may see just one or two of its sections, so any room
        // left after its own matches goes to the best ones from everywhere else.
        var found = BestFirst(scoped, trimmed, terms)
            .Concat(BestFirst(visible.Except(scoped), trimmed, terms))
            .ToList();

        return Matches(found.Count > 0 ? found : scoped);
    }

    private static List<HelpSectionMatch> Matches(IEnumerable<HelpSection> sections) =>
        sections
            .Take(MaxMatches)
            .Select(section => new HelpSectionMatch(section.Topic, section.DocumentTitle, section.Heading, section.Body))
            .ToList();

    private static IEnumerable<HelpSection> BestFirst(IEnumerable<HelpSection> sections, string phrase, List<string> terms) =>
        sections
            .Select(section => (Section: section, Score: ScoreSection(section, phrase, terms)))
            .Where(item => item.Score > 0)
            .OrderByDescending(item => item.Score)
            .ThenBy(item => item.Section.Order)
            .Select(item => item.Section);

    private static int ScoreSection(HelpSection section, string phrase, List<string> terms)
    {
        var score = 0;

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
        "HelpDocs.usage.choosing-a-language.md" => "choosing-a-language",
        "HelpDocs.usage.running-the-nursery.md" => "running-the-nursery",
        "HelpDocs.usage.purchases-and-seed-stock.md" => "purchases-and-seed-stock",
        "HelpDocs.usage.plant-passports.md" => "passports",
        "HelpDocs.usage.printing-and-costs.md" => "printing-and-costs",
        "HelpDocs.usage.selling-and-money.md" => "selling-and-money",
        "HelpDocs.setup.configuration.md" => "configuration",
        "HelpDocs.setup.backups-and-updates.md" => "backups-and-updates",
        _ => resourceName["HelpDocs.".Length..],
    };

    internal static List<HelpSection> ParseDocument(string topic, string markdown)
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

            var visibility = ClassifyVisibility(topic, heading);
            sections.Add(new HelpSection(topic, docTitle, heading, Truncate(body, MaxSectionBodyLength), visibility.OwnerOnly, visibility.RequiredFeatures));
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

    /// <summary>
    /// Who may be shown a section, and which features it needs. A heading nobody has classified yet is kept to the
    /// owner, and the tests fail until it is added to <see cref="Visibility"/>.
    /// </summary>
    private static HelpVisibility ClassifyVisibility(string topic, string heading) =>
        Visibility.GetValueOrDefault((topic, heading), OwnerOnly());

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

    [GeneratedRegex(@"!\[[^\]]*\]\([^)]*\)", RegexOptions.CultureInvariant, matchTimeoutMilliseconds: TextPattern.TimeLimit)]
    private static partial Regex MarkdownImagePattern();

    [GeneratedRegex(@"<[^>]+>", RegexOptions.CultureInvariant, matchTimeoutMilliseconds: TextPattern.TimeLimit)]
    private static partial Regex HtmlTagPattern();

    [GeneratedRegex(@"\[(?<label>[^\]]+)\]\([^)]*\)", RegexOptions.ExplicitCapture | RegexOptions.CultureInvariant, matchTimeoutMilliseconds: TextPattern.TimeLimit)]
    private static partial Regex MarkdownLinkPattern();

    [GeneratedRegex(@"^\s*>\s*\[![A-Z]+\]\s*$", RegexOptions.Multiline | RegexOptions.CultureInvariant, matchTimeoutMilliseconds: TextPattern.TimeLimit)]
    private static partial Regex AlertMarkerPattern();

    [GeneratedRegex(@"^\|\s*[-:]+\s*(\|\s*[-:]+\s*)+\|?$", RegexOptions.ExplicitCapture | RegexOptions.CultureInvariant, matchTimeoutMilliseconds: TextPattern.TimeLimit)]
    private static partial Regex TableSeparatorPattern();

    [GeneratedRegex(@"[A-Za-z0-9']+", RegexOptions.CultureInvariant, matchTimeoutMilliseconds: TextPattern.TimeLimit)]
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

    internal sealed record HelpVisibility(bool OwnerOnly, IReadOnlyList<NurseryFeature> RequiredFeatures);

    internal sealed record HelpSectionMatch(string Topic, string Document, string Heading, string Content);
}
