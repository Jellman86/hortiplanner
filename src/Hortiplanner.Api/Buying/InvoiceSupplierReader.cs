using System.Text;
using System.Text.RegularExpressions;
using Hortiplanner.Api.Operations;

namespace Hortiplanner.Api.Buying;

/// <summary>
/// Works out who an invoice is from: a "trading name of" line when there is one, or else the first name in the letter
/// heading that isn't a title, a label, an address or the nursery itself.
/// </summary>
internal static partial class InvoiceSupplierReader
{
    private const int MatchTimeout = TextPattern.TimeLimit;
    private const int LongestName = 60;
    private const int CustomerLines = 8;
    private const int ContactLines = 8;

    private sealed record Contact(string Domain, string Name, double Y, double Size);

    public static string? Read(IReadOnlyList<TextRow> rows, int? firstHeading, string? ownName)
    {
        foreach (var row in rows)
        {
            if (TradingNamePattern().Match(row.Text) is { Success: true } trading && !IsOwn(trading.Groups["name"].Value, ownName))
            {
                return trading.Groups["name"].Value.Trim();
            }

            if (BuyingFromPattern().Match(row.Text) is { Success: true } boughtFrom && !IsOwn(boughtFrom.Groups["name"].Value, ownName))
            {
                return boughtFrom.Groups["name"].Value.Trim();
            }
        }

        var firstPage = rows.Count == 0 ? 0 : rows[0].Page;
        var heading = rows.Take(firstHeading ?? rows.Count).Where(row => row.Page == firstPage).ToList();
        var customer = CustomerBlocks(heading, ownName);
        var contact = SupplierContact(heading, customer);

        if (FromHeading(heading, customer, contact, ownName) is { } headerName)
        {
            return headerName;
        }

        if (FromFooter(rows, ownName) is { } footerName)
        {
            return footerName;
        }

        return contact?.Domain;
    }

    private static string? FromHeading(List<TextRow> heading, HashSet<TextWord> customer, Contact? contact, string? ownName)
    {
        var candidates = new List<(string Name, TextRow Row, IReadOnlyList<TextWord> Segment, bool HasCompanySuffix, bool IsUnlabelledCustomer)>();

        for (var index = 0; index < heading.Count; index++)
        {
            var row = heading[index];

            foreach (var segment in row.Segments())
            {
                if (customer.Contains(segment[0]))
                {
                    continue;
                }

                var raw = TextRow.TextOf(segment).Trim();
                var text = ExtractCompanyHeader(raw) ?? raw;

                if (IsName(text) && !IsOwn(text, ownName) && FitsContact(text, row, segment, contact))
                {
                    var hasSuffix = CompanySuffixPattern().IsMatch(text);
                    var unlabelledCustomer = !hasSuffix && IsUnlabelledCustomerAddress(heading, index, segment);
                    candidates.Add((text, row, segment, hasSuffix, unlabelledCustomer));
                }
            }
        }

        if (candidates.Count == 0)
        {
            return null;
        }

        // If an unlabelled left-side customer address sits next to a supplier header, prefer the supplier header.
        var preferred = candidates.FirstOrDefault(candidate => !candidate.IsUnlabelledCustomer);
        return preferred.Name ?? candidates[0].Name;
    }

    /// <summary>Extracts "Company Ltd." from a single-line "Company Ltd. 12 High Street, Town, AB1 2CD" header.</summary>
    private static string? ExtractCompanyHeader(string text)
    {
        if (LeadingCompanyAddressPattern().Match(text) is not { Success: true } match)
        {
            return null;
        }

        var name = match.Groups["name"].Value.Trim().TrimEnd(',');
        var rest = text[match.Length..];
        return AddressRestPattern().IsMatch(rest) && IsName(name) ? name : null;
    }

    /// <summary>A left-hand body-sized personal/customer name immediately above a numbered street address.</summary>
    private static bool IsUnlabelledCustomerAddress(List<TextRow> heading, int index, IReadOnlyList<TextWord> segment)
    {
        var row = heading[index];
        var rowSegments = row.Segments();
        var hasRightSibling = rowSegments.Any(other => other[0].Left > segment[^1].Right + 20);
        var maxHeaderSize = heading.Max(item => item.Size);
        if (segment.Max(word => word.Size) >= maxHeaderSize * 1.25 && !hasRightSibling)
        {
            return false;
        }

        var left = segment[0].Left - 10;
        var right = segment[^1].Right + 120;
        var hasStreet = false;
        var hasPostcode = false;

        foreach (var next in heading.Skip(index + 1).Take(5))
        {
            if (row.Y - next.Y > 7 * row.Size)
            {
                break;
            }

            var below = next.Segments().Where(other => other[^1].Right >= left && other[0].Left <= right).ToList();
            if (below.Count == 0)
            {
                continue;
            }

            var line = string.Join(' ', below.Select(TextRow.TextOf));
            if (NumberedStreetPattern().IsMatch(line))
            {
                hasStreet = true;
            }

            if (PostcodePattern().IsMatch(line))
            {
                hasPostcode = true;
            }
        }

        return hasStreet && (hasRightSibling || hasPostcode);
    }

    /// <summary>Falls back to legal company names in the footer when the top logo is an image.</summary>
    private static string? FromFooter(IReadOnlyList<TextRow> rows, string? ownName)
    {
        foreach (var row in rows)
        {
            if (LimitedCompanyPattern().Match(row.Text) is { Success: true } limited)
            {
                var name = limited.Groups["name"].Value.Trim();
                if (IsName(name) && !IsOwn(name, ownName))
                {
                    return name;
                }
            }

            if (FooterBrandCompanyPattern().Match(row.Text) is { Success: true } branded)
            {
                var name = branded.Groups["name"].Value.Trim();
                if (IsName(name) && !IsOwn(name, ownName))
                {
                    return name;
                }
            }
        }

        return null;
    }

    /// <summary>An early, labelled business email can identify a supplier whose letterhead is an image.</summary>
    private static Contact? SupplierContact(List<TextRow> heading, HashSet<TextWord> customer)
    {
        var contacts = new List<Contact>();

        foreach (var row in heading.Take(ContactLines).Where(row => !customer.Contains(row.Words[0])))
        {
            var match = EmailLabelPattern().Match(row.Text);

            if (match.Success && ContactName(match.Groups["domain"].Value) is { } name)
            {
                contacts.Add(new Contact(match.Groups["domain"].Value.ToLowerInvariant(), name, row.Y, row.Size));
            }
        }

        var distinct = contacts.DistinctBy(contact => contact.Domain, StringComparer.Ordinal).ToList();
        return distinct.Count == 1 ? distinct[0] : null;
    }

    private static bool FitsContact(string text, TextRow row, IReadOnlyList<TextWord> segment, Contact? contact) =>
        contact is null || row.Y >= contact.Y || segment.Max(word => word.Size) >= 1.5 * contact.Size
        || string.Equals(CompactName(text), contact.Name, StringComparison.Ordinal);

    internal static string CompactName(string name) => Normalise(name).Replace(" ", string.Empty, StringComparison.Ordinal);

    /// <summary>The business name in a contact domain, for comparing it with saved suppliers.</summary>
    internal static string? ContactName(string text)
    {
        var match = DomainPattern().Match(text);
        var name = match.Groups["name"].Value.ToLowerInvariant();

        return name is "" or "gmail" or "outlook" or "hotmail" or "live" or "yahoo" or "icloud" or "aol" or "btinternet" or "protonmail"
            ? null
            : CompactName(name);
    }

    /// <summary>
    /// The words of the customer's name and address: everything beside a label such as "Bill To:" or "Deliver To:", and
    /// the lines under it that sit across the same stretch of the page, until a gap.
    /// </summary>
    private static HashSet<TextWord> CustomerBlocks(List<TextRow> rows, string? ownName)
    {
        var words = new HashSet<TextWord>();

        for (var index = 0; index < rows.Count; index++)
        {
            var segments = rows[index].Segments();

            for (var at = 0; at < segments.Count; at++)
            {
                var text = TextRow.TextOf(segments[at]);
                var isOwnBlock = IsOwn(text, ownName);
                if (!isOwnBlock && CustomerLabelPattern().Match(text) is not { Success: true })
                {
                    continue;
                }

                // The label's own segment, and the value beside it, if the next segment starts within a short way.
                var left = segments[at][0].Left - 10;
                var right = segments[at][^1].Right;
                segments[at].ToList().ForEach(word => words.Add(word));

                if (!isOwnBlock && at + 1 < segments.Count && segments[at + 1][0].Left - right < 160)
                {
                    right = segments[at + 1][^1].Right;
                    segments[at + 1].ToList().ForEach(word => words.Add(word));
                }

                if (isOwnBlock)
                {
                    Above(rows, index, left, right + 10, words);
                }

                Below(rows, index, left, right + 10, words);
            }
        }

        return words;
    }

    private static void Above(List<TextRow> rows, int index, double left, double right, HashSet<TextWord> words)
    {
        var previous = rows[index];

        for (var cursor = index - 1; cursor >= 0 && index - cursor <= 3; cursor--)
        {
            var row = rows[cursor];
            if (row.Y - previous.Y > 2.5 * row.Size)
            {
                return;
            }

            var inside = row.Segments().Where(segment => segment[^1].Right >= left && segment[0].Left <= right).ToList();
            if (inside.Count == 0)
            {
                continue;
            }

            inside.SelectMany(segment => segment).ToList().ForEach(word => words.Add(word));
            previous = row;
        }
    }

    private static void Below(List<TextRow> rows, int index, double left, double right, HashSet<TextWord> words)
    {
        var previous = rows[index];

        foreach (var row in rows.Skip(index + 1).Take(CustomerLines))
        {
            if (previous.Y - row.Y > 3 * row.Size)
            {
                return;
            }

            var inside = row.Segments().Where(segment => segment[^1].Right >= left && segment[0].Left <= right).ToList();

            if (inside.Count == 0)
            {
                continue;
            }

            inside.SelectMany(segment => segment).ToList().ForEach(word => words.Add(word));
            previous = row;
        }
    }

    /// <summary>A name in the normal way of writing it, to compare one with another.</summary>
    public static string Normalise(string name)
    {
        var text = new StringBuilder();

        foreach (var character in name.ToLowerInvariant().Replace("&", " and ", StringComparison.Ordinal))
        {
            text.Append(char.IsLetterOrDigit(character) ? character : ' ');
        }

        var words = text.ToString().Split(' ', StringSplitOptions.RemoveEmptyEntries).ToList();

        while (words.Count > 1 && words[^1] is "ltd" or "limited" or "plc" or "llp")
        {
            words.RemoveAt(words.Count - 1);
        }

        return string.Join(' ', words);
    }

    /// <summary>The nursery's own name, which is on the invoice as the customer.</summary>
    private static bool IsOwn(string text, string? ownName)
    {
        if (string.IsNullOrWhiteSpace(ownName))
        {
            return false;
        }

        var own = Normalise(ownName);
        var candidate = Normalise(text);
        return own.Length > 0 && candidate.Length > 0 && (candidate.Contains(own, StringComparison.Ordinal) || own.Contains(candidate, StringComparison.Ordinal));
    }

    private static bool IsName(string text) =>
        text.Length is >= 3 and <= LongestName
        && text.Any(char.IsLetter)
        && char.IsUpper(text.First(char.IsLetter))
        && !(text.EndsWith('.') && !CompanyAbbreviationEndPattern().IsMatch(text))
        && text.Count(char.IsDigit) * 3 < text.Length
        && !text.Contains(':', StringComparison.Ordinal)
        && !text.Contains('#', StringComparison.Ordinal)
        && !text.Contains('@', StringComparison.Ordinal)
        && !NotANamePattern().IsMatch(text);

    [GeneratedRegex(@"(?:bill(?:ed)?|invoice[ds]?|deliver(?:ed|y)?|ship(?:ped)?|sold|send|sent|post|charge)\s+to\b|^(?:to|for)\s*:?$|^customer(?:\s+(?:name|details|address))?\s*:|\b(?:invoice|delivery|billing|shipping|customer)\s+address\b", RegexOptions.IgnoreCase, MatchTimeout)]
    private static partial Regex CustomerLabelPattern();

    [GeneratedRegex(@"^(?<name>[A-Z][\w&'.\- ]{1,60}?)\s+is\s+a\s+trading\s+name\s+of\b", RegexOptions.ExplicitCapture, MatchTimeout)]
    private static partial Regex TradingNamePattern();

    [GeneratedRegex(@"\b(?:buying|ordering|shopping)\s+from\s+(?<name>[A-Z][\w&'.\- ]{1,60}?)(?:\.|!|,|\s+below\b|$)", RegexOptions.ExplicitCapture, MatchTimeout)]
    private static partial Regex BuyingFromPattern();

    [GeneratedRegex(@"(?<name>[A-Z][\w&'.\- ]{1,55}?\b(?:Limited|Ltd\.?|Plc\.?|LLP))\s+is\s+a\s+(?:limited\s+)?company\b", RegexOptions.ExplicitCapture, MatchTimeout)]
    private static partial Regex LimitedCompanyPattern();

    [GeneratedRegex(@"(?:^|\s)[A-Za-z0-9._-]+\s*:\s*(?<name>[A-Z][\w&'.\- ]{1,55}?\b(?:Limited|Ltd\.?|Plc\.?|LLP))\b", RegexOptions.ExplicitCapture, MatchTimeout)]
    private static partial Regex FooterBrandCompanyPattern();

    [GeneratedRegex(@"^(?<name>[A-Z][^:;#@]{2,55}?\b(?:Ltd\.?|Limited|Plc\.?|LLP))(?:\s+|,\s*)", RegexOptions.ExplicitCapture, MatchTimeout)]
    private static partial Regex LeadingCompanyAddressPattern();

    [GeneratedRegex(@"\b(?:street|road|rd|lane|ln|drive|avenue|close|way|farm|park|estate|industrial|unit|[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2})\b|\d+", RegexOptions.IgnoreCase, MatchTimeout)]
    private static partial Regex AddressRestPattern();

    [GeneratedRegex(@"\b(?:Ltd\.?|Limited|Plc\.?|LLP|Inc\.?)$", RegexOptions.IgnoreCase, MatchTimeout)]
    private static partial Regex CompanySuffixPattern();

    [GeneratedRegex(@"\b(?:Ltd|Co|Plc|Inc)\.$", RegexOptions.IgnoreCase, MatchTimeout)]
    private static partial Regex CompanyAbbreviationEndPattern();

    [GeneratedRegex(@"^\d{1,4}\s+[A-Za-z][\w'\- ]*\b(?:street|st|road|rd|lane|ln|drive|dr|avenue|ave|close|way|court|place|park|row|gardens|terrace)\b", RegexOptions.IgnoreCase, MatchTimeout)]
    private static partial Regex NumberedStreetPattern();

    [GeneratedRegex(@"\b[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}\b", RegexOptions.IgnoreCase, MatchTimeout)]
    private static partial Regex PostcodePattern();

    [GeneratedRegex(@"^e-?mail(?:\s+address)?\s*:\s*[^@\s]+@(?<domain>[^\s]+)$", RegexOptions.IgnoreCase, MatchTimeout)]
    private static partial Regex EmailLabelPattern();

    [GeneratedRegex(@"^(?<name>[a-z0-9-]+)\.(?:co\.uk|org\.uk|com|org|net|uk)$", RegexOptions.IgnoreCase, MatchTimeout)]
    private static partial Regex DomainPattern();

    [GeneratedRegex(@"^(?:(?:tax|sales|vat|pro-?\s?forma)\s+)?(?:invoice|order|order\s+confirmation|credit\s+note|delivery\s+note|statement|quotation|quote|receipt|remittance|purchase\s+order|confirmation)\b|^page\b|^(?:to|from|deliver|delivery|invoice|bill|ship(?:ping)?|sold|sent|payment|dispatch|begin\s+forwarded|forwarded\s+message|on\s+(?:mon|tue|wed|thu|fri|sat|sun))\b|\b(?:shipping|delivery|payment|dispatch)\s+method\b|\b(?:street|road|rd|lane|ln|drive|avenue|close|way|park|estate|industrial|farm\s+lane|united\s+kingdom|england|scotland|wales)\b|www\.|https?:|\.(?:co\.uk|com|uk|org)\b|\b[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}\b|^(?:vat|tel|telephone|phone|fax|email|e-mail|company|registered|reg|supplier|customer)\b|^thank|^dear\b|^hello\b|^-{2,}", RegexOptions.IgnoreCase, MatchTimeout)]
    private static partial Regex NotANamePattern();
}
