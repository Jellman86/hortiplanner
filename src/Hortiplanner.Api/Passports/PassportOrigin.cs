using Hortiplanner.Api.Data;
using Hortiplanner.Api.Localization;

namespace Hortiplanner.Api.Passports;

/// <summary>
/// The country of origin a passport gives (Part D), worked out when it is issued. Plants count as grown on here,
/// and so take "GB", once they are potted on or pricked out here, or after two weeks under cover or four
/// weeks outside. Xylella hosts and Ceratocystis platani hosts (plane trees) take "GB" only after a year here; a
/// plant not yet marked as a Xylella host or not is treated as a host rather than assumed not to be one. The two and four
/// weeks count only in active growth, which the person must confirm at issue. Plants raised here from seed
/// or cuttings are GB from the start.
/// </summary>
internal static class PassportOrigin
{
    public const string GreatBritain = "GB";

    private static readonly TimeSpan UnderCover = TimeSpan.FromDays(14);
    private static readonly TimeSpan Outside = TimeSpan.FromDays(28);
    private static readonly TimeSpan HostWait = TimeSpan.FromDays(365);

    public static Decision Decide(Facts facts, string lang = AppLanguage.English)
    {
        if (facts.Source != BatchSource.BoughtIn)
        {
            return new(GreatBritain, ServerText.Get(lang, "passportOrigin.raisedHere"));
        }

        if (string.Equals(facts.OriginCountry, GreatBritain, StringComparison.Ordinal))
        {
            return new(GreatBritain, ServerText.Get(lang, "passportOrigin.boughtInGb"));
        }

        var here = facts.Now - facts.ArrivedAt;

        if (HostKeyPrefix(facts) is { } prefix)
        {
            return here >= HostWait
                ? new(GreatBritain, ServerText.Get(lang, $"passportOrigin.{prefix}OverYear"))
                : new(facts.OriginCountry, ServerText.Format(lang, $"passportOrigin.{prefix}UnderYear", ("country", facts.OriginCountry)));
        }

        if (facts.ChangedSince)
        {
            return new(GreatBritain, ServerText.Get(lang, "passportOrigin.pottedOnHere"));
        }

        var underCover = here >= UnderCover && facts.UnderCoverSince is { } since && facts.Now - since >= UnderCover;
        var outside = here >= Outside && facts.OutsideSince is { } outdoors && facts.Now - outdoors >= Outside;
        if (underCover || outside)
        {
            var ruleKey = (underCover, facts.ActiveGrowthConfirmed) switch
            {
                (true, true) => "passportOrigin.underCoverConfirmed",
                (true, false) => "passportOrigin.underCoverConfirm",
                (false, true) => "passportOrigin.outsideConfirmed",
                (false, false) => "passportOrigin.outsideConfirm",
            };
            return new(
                facts.ActiveGrowthConfirmed ? GreatBritain : facts.OriginCountry,
                ServerText.Format(lang, ruleKey, ("country", facts.OriginCountry)),
                true);
        }

        return new(facts.OriginCountry, ServerText.Format(lang, "passportOrigin.notGrownOn", ("country", facts.OriginCountry)));
    }

    /// <summary>Key prefix for plants that wait a year before taking GB, or null if not subject to a year's wait. One not yet marked is treated as a host.</summary>
    private static string? HostKeyPrefix(Facts facts)
    {
        if (!facts.XylellaHost.HasValue)
        {
            return "unchecked";
        }

        if (facts.XylellaHost.Value)
        {
            return "xylella";
        }

        return facts.CeratocystisHost ? "plane" : null;
    }

    /// <param name="ArrivedAt">When the plants arrived, or were sown or taken as cuttings.</param>
    /// <param name="ChangedSince">Whether they have been potted on or pricked out here since.</param>
    /// <param name="UnderCoverSince">Since when the tray has been in a greenhouse, polytunnel or cold frame without a break, or null if it isn't now.</param>
    /// <param name="CeratocystisHost">Whether the plant is a plane tree, which hosts Ceratocystis platani.</param>
    internal sealed record Facts(
        BatchSource Source,
        string OriginCountry,
        DateTimeOffset ArrivedAt,
        DateTimeOffset Now,
        bool ChangedSince,
        DateTimeOffset? UnderCoverSince,
        bool? XylellaHost,
        bool CeratocystisHost = false,
        bool ActiveGrowthConfirmed = false,
        DateTimeOffset? OutsideSince = null);

    internal sealed record Decision(string Country, string Rule, bool NeedsActiveGrowthConfirmation = false);
}
