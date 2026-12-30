namespace Hortiplanner.Api.Data;

/// <summary>Settings for the whole nursery. There is only ever one row.</summary>
internal sealed class NurserySettings
{
    public const int SingleId = 1;

    public int Id { get; init; } = SingleId;

    /// <summary>How much signing in the nursery wants.</summary>
    public SignInLevel SignInLevel { get; set; } = SignInLevel.Personal;

    public string? NurseryName { get; set; }

    public string? Address { get; set; }

    public string? Phone { get; set; }

    public string? Email { get; set; }

    public string? Website { get; set; }

    /// <summary>The plant health registration number, as printed on plant passports.</summary>
    public string? RegistrationNumber { get; set; }

    public string? VatNumber { get; set; }

    /// <summary>Whether the nursery is registered for VAT, so its invoices charge it.</summary>
    public bool VatRegistered { get; set; }

    /// <summary>
    /// Whether invoice lines marked as not for the nursery still count in the money figures. Off by default, so they are
    /// left out, because they aren't nursery spending.
    /// </summary>
    public bool CountNotForNurserySpending { get; set; }

    /// <summary>Days a customer has to pay an invoice.</summary>
    public int PaymentTermsDays { get; set; } = 30;

    /// <summary>How customers should pay trade invoices, printed at the foot of each invoice and snapshotted at issue.</summary>
    public string? PaymentDetails { get; set; }

    /// <summary>The nursery's logo, for labels and invoices. One colour prints best on a thermal printer.</summary>
    public byte[]? Logo { get; set; }

    public string? LogoContentType { get; set; }

    /// <summary>Each kind of label's chosen style, as JSON keyed by label kind.</summary>
    public string LabelStyles { get; set; } = "{}";

    /// <summary>An ArcGIS Location Platform key for satellite pictures behind the places map. Optional.</summary>
    public string? MapImageryKey { get; set; }

    /// <summary>When the nursery's plant health authorisation is next renewed, so the owner is reminded beforehand.</summary>
    public DateOnly? AuthorisationRenewsOn { get; set; }

    /// <summary>Whether the owner has confirmed APHA authorisation to issue UK plant passports: Yes, NotYet, NotSure, or null.</summary>
    public string? PassportAuthorisationStatus { get; set; }

    /// <summary>Whether the nursery sells plants to businesses or online, by phone or by post.</summary>
    public bool? SellsTradeOrDistance { get; set; }

    /// <summary>Self-declared yearly plant health compliance checks saved as JSON.</summary>
    public string ComplianceDeclarations { get; set; } = "{}";

    /// <summary>Whether places are drawn on the nursery's own map picture rather than the satellite or street map.</summary>
    public bool MapUsesPicture { get; set; }

    /// <summary>The owner's OpenRouter key for Ask Hortiplanner, encrypted with the server's data protection keys.</summary>
    public string? AssistantKey { get; set; }

    /// <summary>The OpenRouter model Ask Hortiplanner uses, such as "anthropic/claude-sonnet-4".</summary>
    public string? AssistantModel { get; set; }

    /// <summary>Whether staff can ask too, or only the owner.</summary>
    public bool AssistantForStaff { get; set; }

    /// <summary>Whether Ask Hortiplanner may read nursery finances and buying records for the owner alone. Off by default.</summary>
    public bool AssistantShareBusinessData { get; set; }

    /// <summary>The parts of Hortiplanner the owner has turned off. Everything else is on.</summary>
    public List<NurseryFeature> FeaturesOff { get; set; } = [];

    /// <summary>Outgoing SMTP mail server host name.</summary>
    public string? EmailSmtpHost { get; set; }

    /// <summary>Outgoing SMTP mail server port.</summary>
    public int? EmailSmtpPort { get; set; }

    /// <summary>SMTP transport security: StartTls, SslOnConnect or None.</summary>
    public string? EmailSmtpSecurity { get; set; }

    /// <summary>Optional username for SMTP authentication.</summary>
    public string? EmailSmtpUsername { get; set; }

    /// <summary>Encrypted SMTP password, protected at rest with data protection keys.</summary>
    public string? EmailSmtpPassword { get; set; }

    /// <summary>Sender email address used on outgoing mail.</summary>
    public string? EmailFromAddress { get; set; }

    /// <summary>Optional sender display name used on outgoing mail.</summary>
    public string? EmailFromName { get; set; }

    /// <summary>Whether scheduled alert and inspection digests are sent automatically.</summary>
    public bool EmailDigestEnabled { get; set; }

    /// <summary>Digest schedule frequency: Daily or Weekly.</summary>
    public string? EmailDigestFrequency { get; set; }

    /// <summary>Comma-separated recipient email addresses for scheduled digests.</summary>
    public string? EmailDigestRecipients { get; set; }

    /// <summary>When the last alert and inspection digest was sent.</summary>
    public DateTimeOffset? EmailLastDigestSentAt { get; set; }

    /// <summary>Incremented each time Nursery details are saved, so a stale page on another device cannot silently overwrite a newer save.</summary>
    public int DetailsVersion { get; set; }
}
