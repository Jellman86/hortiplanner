<script lang="ts">
  import ArrowRight from "@lucide/svelte/icons/arrow-right";
  import Camera from "@lucide/svelte/icons/camera";
  import ChevronDown from "@lucide/svelte/icons/chevron-down";
  import Music from "@lucide/svelte/icons/music";
  import ShieldCheck from "@lucide/svelte/icons/shield-check";
  import ShieldOff from "@lucide/svelte/icons/shield-off";
  import { onMount, tick } from "svelte";
  import { api } from "../../api/client";
  import { inviteLink } from "../../lib/boot";
  import {
    readCredentialChallenge,
    readProblemDetail,
    type CredentialChallenge,
  } from "../../lib/credentialCheck";
  import { isOn } from "../../lib/features.svelte";
  import { expectLoaded } from "../../lib/loadState";
  import { createLoader } from "../../lib/loader.svelte";
  import { shrinkPhoto } from "../../lib/photo";
  import { attempt, optional, type Schemas } from "../../lib/types";
  import Avatar from "../Avatar.svelte";
  import FormPanel from "../FormPanel.svelte";
  import LoadError from "../LoadError.svelte";
  import PageHeader from "../PageHeader.svelte";
  import Loading from "../work/Loading.svelte";
  import ConfirmSignIn from "./ConfirmSignIn.svelte";
  import CopyButton from "./CopyButton.svelte";
  import SaveResult from "./SaveResult.svelte";
  import { i18n } from "../../lib/i18n";

  let { onBack, onSigningIn }: { onBack: () => void; onSigningIn: () => void } =
    $props();

  type Member = Schemas["StaffMember"];
  type SignInWay = "name" | "password" | "invite";

  const loader = createLoader(
    i18n.m.settings.staff.theStaffListCouldntBeLoaded,
  );

  let staff = $state<Member[]>([]);
  let addOpen = $state(false);
  let addButton = $state<HTMLButtonElement | null>(null);
  let name = $state("");
  let way = $state<SignInWay>("invite");
  let level = $state<Schemas["SignInLevel"]>("Personal");
  const allowNameOnly = $derived(level !== "Strict");
  const levels: Record<Schemas["SignInLevel"], string> = {
    get Open() {
      return i18n.m.settings.staff.nobodySignsInSoEveryDevice;
    },
    get Names() {
      return i18n.m.settings.staff.everyoneSignsInByTappingTheir;
    },
    get Personal() {
      return i18n.m.settings.staff.eachPersonSignsInTheWay;
    },
    get Strict() {
      return i18n.m.settings.staff.everyoneNeedsAPasswordPasskeyOr;
    },
  };
  const everyoneTaps = $derived(level === "Open" || level === "Names");

  let password = $state("");
  let pin = $state("");
  let addProblem = $state("");
  let addNotice = $state("");
  let addChallenge = $state<CredentialChallenge | null>(null);
  let cardProblem = $state<{ id: string; text: string } | null>(null);
  let cardNotice = $state<{ id: string; text: string } | null>(null);
  let pendingCheck = $state<{
    memberId: string;
    challenge: CredentialChallenge;
    retry: () => Promise<void>;
  } | null>(null);
  let link = $state("");
  // Whose invitation it is: it opens in their card, so two new starters can't be given each other's.
  let linkFor = $state("");
  let myId = $state("");
  let inviteQr = $state("");
  let inviteQrProblem = $state("");
  const canShare = typeof navigator.share === "function";

  async function loadInviteQr(current: string) {
    inviteQr = "";
    inviteQrProblem = "";
    try {
      const { data, response } = await api.POST("/api/staff/qr", {
        body: { text: current },
      });
      if (link !== current) return;
      if (response.ok && data?.svg) {
        inviteQr = data.svg;
        inviteQrProblem = "";
      } else {
        inviteQrProblem = i18n.m.settings.staff.theQrCodeCouldntBeDrawn;
      }
    } catch {
      if (link === current) {
        inviteQrProblem = i18n.m.settings.staff.theQrCodeCouldntBeDrawn;
      }
    }
  }

  // Drawn whenever there's a new invitation link.
  $effect(() => {
    const current = link;
    inviteQr = "";
    inviteQrProblem = "";

    if (current) {
      void loadInviteQr(current);
    }
  });

  async function shareLink() {
    try {
      await navigator.share({
        title: i18n.m.settings.staff.yourHortiplannerInvitation,
        url: link,
      });
    } catch {
      // They closed the share sheet.
    }
  }
  let changingPinFor = $state<string | null>(null);
  let newPin = $state("");
  let settingPasswordFor = $state<string | null>(null);
  let newPassword = $state("");
  let tuneFor = $state<string | null>(null);
  let savingTune = $state(false);
  let confirmingOwnerFor = $state<string | null>(null);
  let savingOwnerId = $state<string | null>(null);
  let moreFor = $state<string | null>(null);
  let leftOpen = $state(false);
  const activeOwnersCount = $derived(
    staff.filter((member) => !member.archived && member.isOwner).length,
  );
  const canBecomeOwner = (member: Member) =>
    !member.archived &&
    !member.isOwner &&
    !member.nameOnly &&
    (member.hasPassword || member.hasPasskey || member.hasExternalLogin);
  const maxTuneBytes = 4 * 1024 * 1024;
  let preview: HTMLAudioElement | null = null;

  const pinProblem = $derived(i18n.m.settings.staff.aPinMustBe4To);
  const passwordProblem = $derived(
    i18n.m.settings.staff.aPasswordMustBeAtLeast,
  );

  /** For one person's card. Asked for as each change starts, so the last answer goes before the next one comes. */
  const setCardProblem = (id: string) => {
    cardNotice = null;
    return (message: string) => {
      cardProblem = message ? { id, text: message } : null;
    };
  };

  async function load(reset = false) {
    await loader.run(
      async () => {
        const [staffRes, meRes, settingsRes] = await Promise.all([
          api.GET("/api/staff"),
          api.GET("/api/account/me"),
          api.GET("/api/staff/sign-in-settings"),
        ]);
        staff = expectLoaded(
          staffRes,
          i18n.m.settings.staff.theStaffListCouldntBeLoaded,
        );
        myId = expectLoaded(
          meRes,
          i18n.m.settings.staff.theStaffListCouldntBeLoaded,
        ).id;
        level = expectLoaded(
          settingsRes,
          i18n.m.settings.staff.theStaffListCouldntBeLoaded,
        ).level;
      },
      { reset },
    );
  }

  onMount(() => void load());

  function signsInWith(member: Member) {
    if (everyoneTaps && !member.isOwner) {
      return i18n.m.settings.staff.theyTapTheirName;
    }

    if (member.nameOnly) {
      return allowNameOnly
        ? i18n.m.settings.staff.theySignInByTappingTheir
        : i18n.m.settings.staff.tappingTheirNameIsTurnedOff;
    }

    const ways = i18n.m.settings.staff.signsInWith;
    const { hasPassword, hasPasskey, hasExternalLogin } = member;

    if (hasPassword) {
      return hasPasskey
        ? hasExternalLogin
          ? ways.anyOfThem
          : ways.passwordOrPasskey
        : hasExternalLogin
          ? ways.passwordOrStaffLogin
          : ways.password;
    }

    if (hasPasskey) {
      return hasExternalLogin ? ways.passkeyOrStaffLogin : ways.passkey;
    }

    return hasExternalLogin
      ? ways.staffLogin
      : member.hasPin
        ? i18n.m.settings.staff.theySignInWithAShared
        : i18n.m.settings.staff.theyCantSignInYet;
  }

  async function submitAdd() {
    addNotice = "";

    await attempt(
      async () => {
        const addedName = name.trim();
        const inviting = way === "invite";
        const { data, error, response } = await api.POST("/api/staff", {
          body: {
            name,
            pin: optional(pin),
            password: way === "password" ? password : null,
            nameOnly: way === "name",
          },
        });

        const challenge = readCredentialChallenge(response, error);
        if (challenge) {
          addProblem = "";
          addChallenge = challenge;
          return;
        }

        if (response.status === 409) {
          addChallenge = null;
          addProblem = i18n.m.settings.staff.someoneWithThatNameIsAlready;
        } else if (!response.ok) {
          addChallenge = null;
          addProblem =
            response.status === 400
              ? (readProblemDetail(error) ??
                (optional(pin) === null ? passwordProblem : pinProblem))
              : i18n.m.settings.staff.thatPersonCouldntBeAddedJust;
        } else {
          addChallenge = null;
          addProblem = "";
          addNotice = i18n.t(i18n.m.settings.staff.hasBeenAdded, { addedName });
          name = "";
          pin = "";
          password = "";
          addOpen = false;
          await load();
          // The invitation is what they need next, so it opens in their card rather than waiting to be found.
          if (inviting && data) await runInvite(data.id);
        }
      },
      (message) => (addProblem = message),
    );
  }

  const add = (event: SubmitEvent) => {
    event.preventDefault();
    void submitAdd();
  };

  async function runInvite(id: string) {
    cardNotice = null;
    await attempt(async () => {
      const { data, error, response } = await api.POST(
        "/api/staff/{id}/invite",
        {
          params: { path: { id } },
        },
      );

      const challenge = readCredentialChallenge(response, error);
      if (challenge) {
        cardProblem = null;
        pendingCheck = {
          memberId: id,
          challenge,
          retry: async () => {
            pendingCheck = null;
            await runInvite(id);
          },
        };
        return;
      }

      if (data && response.ok) {
        pendingCheck = null;
        cardProblem = null;
        link = inviteLink(location.origin, id, data.token);
        linkFor = id;
        await tick();
        document
          .querySelector(".invite-card")
          ?.scrollIntoView({ behavior: "smooth", block: "center" });
      } else {
        cardProblem = {
          id,
          text: i18n.m.settings.staff.thatInvitationCouldntBeMadeJust,
        };
      }
    }, setCardProblem(id));
  }

  async function submitPin(id: string) {
    cardNotice = null;
    await attempt(async () => {
      const { error, response } = await api.POST("/api/staff/{id}/pin", {
        params: { path: { id } },
        body: { pin: newPin },
      });

      const challenge = readCredentialChallenge(response, error);
      if (challenge) {
        cardProblem = null;
        pendingCheck = {
          memberId: id,
          challenge,
          retry: async () => {
            pendingCheck = null;
            await submitPin(id);
          },
        };
        return;
      }

      if (response.ok) {
        pendingCheck = null;
        changingPinFor = null;
        newPin = "";
        cardProblem = null;
        cardNotice = {
          id,
          text: i18n.m.settings.staff.theirNewPinHasBeenSaved,
        };
        await load();
      } else {
        cardProblem = {
          id,
          text:
            response.status === 400
              ? pinProblem
              : i18n.m.settings.staff.thatPinCouldntBeSavedJust,
        };
      }
    }, setCardProblem(id));
  }

  const savePin = (event: SubmitEvent, id: string) => {
    event.preventDefault();
    void submitPin(id);
  };

  async function submitPassword(id: string) {
    cardNotice = null;
    await attempt(async () => {
      const { error, response } = await api.POST("/api/staff/{id}/password", {
        params: { path: { id } },
        body: { password: newPassword },
      });

      const challenge = readCredentialChallenge(response, error);
      if (challenge) {
        cardProblem = null;
        pendingCheck = {
          memberId: id,
          challenge,
          retry: async () => {
            pendingCheck = null;
            await submitPassword(id);
          },
        };
        return;
      }

      if (response.ok) {
        pendingCheck = null;
        settingPasswordFor = null;
        newPassword = "";
        cardProblem = null;
        cardNotice = {
          id,
          text: i18n.m.settings.staff.theirPasswordHasBeenSaved,
        };
        await load();
      } else {
        cardProblem = {
          id,
          text:
            response.status === 400
              ? (readProblemDetail(error) ?? passwordProblem)
              : i18n.m.settings.staff.thatPasswordCouldntBeSavedJust,
        };
      }
    }, setCardProblem(id));
  }

  const savePassword = (event: SubmitEvent, id: string) => {
    event.preventDefault();
    void submitPassword(id);
  };

  // A sign-in tune: a bit of fun the owner chooses, played on that person's device when they sign in.
  const chooseTune = (event: Event, member: Member) => {
    const input = event.currentTarget as HTMLInputElement;
    const file = input.files?.[0];
    input.value = "";

    if (!file) {
      return;
    }

    // Checked here too: a phone sending a big file the server then refuses can look like a lost connection.
    if (file.size > maxTuneBytes) {
      cardProblem = {
        id: member.id,
        text: i18n.m.settings.staff.thatTuneIsTooBigUse,
      };
      return;
    }

    savingTune = true;

    return attempt(async () => {
      try {
        const response = await fetch(`/api/staff/${member.id}/tune`, {
          method: "PUT",
          body: file,
        });

        cardProblem = response.ok
          ? null
          : {
              id: member.id,
              text:
                response.status === 415
                  ? i18n.m.settings.staff.thatFileCantBePlayedOn
                  : response.status === 413
                    ? i18n.m.settings.staff.thatTuneIsTooBigUse
                    : i18n.m.settings.staff.theTuneCouldntBeSavedPlease,
            };
        if (response.ok) {
          cardNotice = {
            id: member.id,
            text: i18n.m.settings.staff.theSignInTuneHasBeen,
          };
          await load();
        }
      } finally {
        savingTune = false;
      }
    }, setCardProblem(member.id));
  };

  function playPreview(member: Member) {
    preview?.pause();
    preview = new Audio(`/api/staff/${member.id}/tune?at=${Date.now()}`);
    void preview.play().catch(() => {});
  }

  // A picture shown beside their name. Shrunk on the phone first: it's only ever shown small.
  const choosePicture = (event: Event, member: Member) => {
    const input = event.currentTarget as HTMLInputElement;
    const file = input.files?.[0];
    input.value = "";

    if (!file) {
      return;
    }

    return attempt(async () => {
      const response = await fetch(`/api/staff/${member.id}/picture`, {
        method: "PUT",
        body: await shrinkPhoto(file, 512),
      });
      cardProblem = response.ok
        ? null
        : {
            id: member.id,
            text: i18n.m.settings.staff.thatPictureCouldntBeSavedPlease,
          };
      if (response.ok) {
        cardNotice = {
          id: member.id,
          text: i18n.m.settings.staff.theirPictureHasBeenSaved,
        };
        await load();
      }
    }, setCardProblem(member.id));
  };

  const removePicture = (member: Member) =>
    attempt(async () => {
      const { response } = await api.DELETE("/api/staff/{id}/picture", {
        params: { path: { id: member.id } },
      });
      if (response.ok) {
        cardNotice = {
          id: member.id,
          text: i18n.m.settings.staff.theirPictureHasBeenRemoved,
        };
        await load();
      } else {
        cardProblem = {
          id: member.id,
          text: i18n.m.settings.staff.thePictureCouldntBeRemovedPlease,
        };
      }
    }, setCardProblem(member.id));

  const removeTune = (member: Member) =>
    attempt(async () => {
      preview?.pause();
      const { response } = await api.DELETE("/api/staff/{id}/tune", {
        params: { path: { id: member.id } },
      });
      if (response.ok) {
        cardNotice = {
          id: member.id,
          text: i18n.m.settings.staff.theirSignInTuneHasBeen,
        };
        await load();
      } else {
        cardProblem = {
          id: member.id,
          text: i18n.m.settings.staff.theTuneCouldntBeRemovedPlease,
        };
      }
    }, setCardProblem(member.id));

  async function submitMakeNameOnly(member: Member) {
    await attempt(async () => {
      const { error, response } = await api.POST("/api/staff/{id}/name-only", {
        params: { path: { id: member.id } },
      });

      const challenge = readCredentialChallenge(response, error);
      if (challenge) {
        cardProblem = null;
        pendingCheck = {
          memberId: member.id,
          challenge,
          retry: async () => {
            pendingCheck = null;
            await submitMakeNameOnly(member);
          },
        };
        return;
      }

      if (response.ok) {
        pendingCheck = null;
        cardNotice = {
          id: member.id,
          text: i18n.t(i18n.m.settings.staff.nowSignsInByTappingTheir, {
            name: member.name,
          }),
        };
        await load();
      } else {
        cardProblem = {
          id: member.id,
          text: i18n.m.settings.staff.thatCouldntBeChangedJustNow,
        };
      }
    }, setCardProblem(member.id));
  }

  const makeNameOnly = (member: Member) => {
    if (
      !confirm(
        i18n.t(i18n.m.settings.staff.willSignInByTappingTheir, {
          name: member.name,
        }),
      )
    ) {
      return;
    }

    return submitMakeNameOnly(member);
  };

  const welcomeBack = (member: Member) =>
    attempt(async () => {
      const { response } = await api.POST("/api/staff/{id}/restore", {
        params: { path: { id: member.id } },
      });
      if (response.ok) {
        cardNotice = {
          id: member.id,
          text: i18n.t(i18n.m.settings.staff.isBackOnTheListSend, {
            name: member.name,
          }),
        };
        await load();
      } else {
        cardProblem = {
          id: member.id,
          text: i18n.m.settings.staff.thatPersonCouldntBeRestoredJust,
        };
      }
    }, setCardProblem(member.id));

  async function submitErase(member: Member) {
    cardNotice = null;
    await attempt(async () => {
      const { data, error, response } = await api.POST(
        "/api/staff/{id}/erase",
        {
          params: { path: { id: member.id } },
        },
      );
      const challenge = readCredentialChallenge(response, error);
      if (challenge) {
        cardProblem = null;
        pendingCheck = {
          memberId: member.id,
          challenge,
          retry: async () => {
            pendingCheck = null;
            await submitErase(member);
          },
        };
        return;
      }

      if (response.ok) {
        pendingCheck = null;
        cardProblem = null;
        const nameKept = Boolean(data?.nameKeptForPassports);
        cardNotice = {
          id: member.id,
          text: nameKept
            ? i18n.t(
                i18n.m.settings.staff
                  .personalDetailsAndAskHortiplannerConversatio,
                { name: member.name },
              )
            : i18n.m.settings.staff.theirPersonalDetailsAndAskHortiplanner,
        };
        await load();
      } else {
        cardProblem = {
          id: member.id,
          text: i18n.m.settings.staff.thosePersonalDetailsCouldntBeRemoved,
        };
      }
    }, setCardProblem(member.id));
  }

  const erase = (member: Member) => {
    const prompt = member.hasPassportRecords
      ? i18n.t(i18n.m.settings.staff.removeSAskHortiplannerConversationsAnd, {
          name: member.name,
        })
      : i18n.t(i18n.m.settings.staff.removeSPersonalDetailsAndAsk, {
          name: member.name,
        });

    if (!confirm(prompt)) {
      return;
    }

    return submitErase(member);
  };

  const archive = (member: Member) => {
    if (
      !confirm(
        i18n.t(i18n.m.settings.staff.hasLeftTheirPasswordSharedDevice, {
          name: member.name,
        }),
      )
    ) {
      return;
    }

    return attempt(async () => {
      const { response } = await api.POST("/api/staff/{id}/archive", {
        params: { path: { id: member.id } },
      });

      if (response.ok) {
        moreFor = null;
        await load();
        // Their card has moved down to the people who have left, so that's where the answer is.
        leftOpen = true;
        cardNotice = {
          id: member.id,
          text: i18n.t(i18n.m.settings.staff.hasBeenMarkedAsLeft, {
            name: member.name,
          }),
        };
      } else if (response.status === 409) {
        cardProblem = {
          id: member.id,
          text: i18n.m.settings.staff.thereMustAlwaysBeAtLeast,
        };
      } else if (response.status === 400) {
        cardProblem = {
          id: member.id,
          text: i18n.m.settings.staff.youCantRemoveYourOwnAccount,
        };
      } else {
        cardProblem = {
          id: member.id,
          text: i18n.m.settings.staff.thatPersonCouldntBeMarkedAs,
        };
      }
    }, setCardProblem(member.id));
  };

  const setOwner = (member: Member, isOwner: boolean) =>
    attempt(async () => {
      savingOwnerId = member.id;
      cardProblem = null;
      cardNotice = null;
      try {
        const { response, error } = await api.PUT("/api/staff/{id}/owner", {
          params: { path: { id: member.id } },
          body: { isOwner },
        });

        const challenge = readCredentialChallenge(response, error);
        if (challenge) {
          cardProblem = null;
          pendingCheck = {
            memberId: member.id,
            challenge,
            retry: async () => {
              pendingCheck = null;
              await setOwner(member, isOwner);
            },
          };
          return;
        }

        if (response.ok) {
          pendingCheck = null;
          confirmingOwnerFor = null;
          await load();
          cardNotice = {
            id: member.id,
            text: isOwner
              ? i18n.t(i18n.m.settings.staff.nowHasOwnerAccess, {
                  name: member.name,
                })
              : i18n.t(i18n.m.settings.staff.removedOwnerAccessFrom, {
                  name: member.name,
                }),
          };
        } else if (response.status === 409) {
          cardProblem = {
            id: member.id,
            text:
              error?.problem === "NeedsCredentials"
                ? i18n.m.settings.staff.giveThisPersonAPasswordPasskey
                : error?.problem === "LastOwner"
                  ? i18n.m.settings.staff.thereMustAlwaysBeAtLeast
                  : i18n.m.settings.staff.theirOwnerAccessCouldntBeChanged,
          };
        } else {
          cardProblem = {
            id: member.id,
            text: i18n.m.settings.staff.theirOwnerAccessCouldntBeChanged2,
          };
        }
      } finally {
        savingOwnerId = null;
      }
    }, setCardProblem(member.id));
</script>

{#snippet answer(member: Member)}
  <SaveResult
    problem={cardProblem?.id === member.id ? cardProblem.text : ""}
    saved={cardNotice?.id === member.id ? cardNotice.text : ""}
  />
{/snippet}

<main class="page-wide">
  <PageHeader
    title={i18n.m.settings.staff.staff}
    subtitle={loader.loaded
      ? i18n.t(i18n.m.settings.staff.youCanChangeThisForThe, {
          level: levels[level],
        })
      : ""}
    actionLabel={!loader.failed ? i18n.m.settings.staff.addAPerson : ""}
    actionDisabled={!loader.loaded}
    actionHidden={addOpen}
    actionExpanded={addOpen}
    bind:actionEl={addButton}
    onAction={() => (addOpen = true)}
  />
  {#if loader.loading}
    <Loading text={i18n.m.settings.staff.loadingStaff} />
  {:else if loader.failed}
    <LoadError message={loader.problem} onRetry={() => void load(true)} />
  {:else}
    {#if loader.reloadFailed}
      <LoadError message={loader.problem} onRetry={() => void load()} />
    {/if}
    <div>
      <button class="link-button" onclick={onSigningIn}>
        <ArrowRight size={16} aria-hidden="true" />{i18n.m.settings.staff
          .goToSigningIn}
      </button>
    </div>

    <SaveResult saved={addNotice} />

    <FormPanel
      bind:open={addOpen}
      label={i18n.m.settings.staff.addAPerson}
      hideTrigger
      returnFocusTo={addButton}
    >
      <div class="form-card stack">
        <form class="stack staff-form" onsubmit={add}>
          <h2 class="form-heading">{i18n.m.settings.staff.addAPerson}</h2>
          <label>
            {i18n.m.settings.staff.name} <input bind:value={name} required />
          </label>
          <label>
            {i18n.m.settings.staff.howTheySignIn}
            <select bind:value={way}>
              {#if allowNameOnly}
                <option value="name">
                  {i18n.m.settings.staff.justTapTheirName}
                </option>
              {/if}
              <option value="password">
                {i18n.m.settings.staff.aPasswordYouGiveThem}
              </option>
              <option value="invite">
                {i18n.m.settings.staff.sendThemAnInvitation}
              </option>
            </select>
          </label>
          {#if way === "password"}
            <label>
              {i18n.m.settings.staff.passwordAtLeast8Characters}
              <input
                bind:value={password}
                autocomplete="off"
                minlength="8"
                required
              />
            </label>
          {/if}
          {#if isOn("BenchStations")}
            <label>
              {i18n.m.settings.staff.pinForASharedPhoneOr}
              <input
                class="pin-box"
                bind:value={pin}
                inputmode="numeric"
                autocomplete="off"
              />
            </label>
          {/if}
          <div class="row form-actions">
            <button type="submit">
              {way === "invite"
                ? i18n.m.settings.staff.addAndInviteThem
                : i18n.m.settings.staff.addThisPerson}
            </button>
            <button
              type="button"
              class="secondary"
              onclick={() => (addOpen = false)}
            >
              {i18n.m.common.cancel}
            </button>
          </div>
        </form>
        {#if addChallenge}
          <ConfirmSignIn
            challenge={addChallenge}
            onConfirmed={async () => {
              addChallenge = null;
              await submitAdd();
            }}
            onCancel={() => (addChallenge = null)}
          />
        {/if}
        <SaveResult problem={addProblem} />
      </div>
    </FormPanel>

    <section class="stack">
      <div class="staff-grid">
        {#each staff.filter((member) => !member.archived) as member (member.id)}
          <div class="card stack tight staff-card">
            <strong class="person-heading">
              <Avatar
                id={member.id}
                name={member.name}
                pictureAt={member.pictureAt}
              />
              <span>{member.name}</span>
              {#if member.isOwner}<span class="pill">
                  {i18n.m.settings.staff.owner}
                </span>{/if}
              {#if member.id === myId}<span class="pill">
                  {i18n.m.settings.staff.you}
                </span>{/if}
            </strong>
            <span class="muted">{signsInWith(member)}</span>
            {#if link && linkFor === member.id}
              <div class="invite-card stack tight" data-invite-for={member.id}>
                <h3 class="invite-heading">
                  {i18n.t(i18n.m.settings.staff.invitationFor, {
                    name: member.name,
                  })}
                </h3>
                <p>
                  {i18n.m.settings.staff.letThemScanThisWithTheir}
                </p>
                {#if inviteQr}
                  <img
                    class="invite-qr"
                    src="data:image/svg+xml;charset=utf-8,{encodeURIComponent(
                      inviteQr,
                    )}"
                    alt={i18n.m.settings.staff.qrCodeOfTheInvitationLink}
                  />
                {:else if inviteQrProblem}
                  <div class="stack tight" role="alert">
                    <p class="problem">{inviteQrProblem}</p>
                    <div>
                      <button
                        type="button"
                        class="secondary"
                        onclick={() => void loadInviteQr(link)}
                      >
                        {i18n.m.common.tryAgain}
                      </button>
                    </div>
                  </div>
                {/if}
                <p class="link" data-testid="invite-link">{link}</p>
                <div class="row">
                  {#if canShare}
                    <button onclick={shareLink}>
                      {i18n.m.settings.staff.share}
                    </button>
                  {/if}
                  <CopyButton
                    text={link}
                    label={i18n.m.settings.staff.copyLink}
                  />
                </div>
              </div>
            {/if}
            {#if changingPinFor === member.id}
              <form
                class="stack staff-form"
                onsubmit={(event) => savePin(event, member.id)}
              >
                <label>
                  {i18n.m.settings.staff.newPin}
                  <input
                    class="pin-box"
                    bind:value={newPin}
                    inputmode="numeric"
                    autocomplete="off"
                    required
                  />
                </label>
                <div class="row">
                  <button type="submit">{i18n.m.settings.staff.savePin}</button>
                  <button
                    type="button"
                    class="secondary"
                    onclick={() => {
                      changingPinFor = null;
                      newPin = "";
                      if (pendingCheck?.memberId === member.id) {
                        pendingCheck = null;
                      }
                    }}
                  >
                    {i18n.m.common.cancel}
                  </button>
                </div>
              </form>
            {:else if settingPasswordFor === member.id}
              <form
                class="stack staff-form"
                onsubmit={(event) => savePassword(event, member.id)}
              >
                <label>
                  {i18n.t(i18n.m.settings.staff.newPasswordAtLeastCharacters, {
                    value: member.isOwner ? 12 : 8,
                  })}
                  <input bind:value={newPassword} autocomplete="off" required />
                </label>
                <div class="row">
                  <button type="submit">
                    {i18n.m.settings.staff.savePassword}
                  </button>
                  <button
                    type="button"
                    class="secondary"
                    onclick={() => {
                      settingPasswordFor = null;
                      newPassword = "";
                      if (pendingCheck?.memberId === member.id) {
                        pendingCheck = null;
                      }
                    }}
                  >
                    {i18n.m.common.cancel}
                  </button>
                </div>
              </form>
            {:else if tuneFor === member.id}
              <div class="stack">
                <h3 class="form-heading">{i18n.m.settings.staff.picture}</h3>
                <p class="muted">
                  {i18n.m.settings.staff.itsShownBesideTheirNameWhen}
                </p>
                <label class="file-link">
                  <Camera size={16} aria-hidden="true" />
                  <span>
                    {member.pictureAt
                      ? i18n.m.settings.staff.changeThePicture
                      : i18n.m.settings.staff.chooseAPicture}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onchange={(event) => choosePicture(event, member)}
                  />
                </label>
                {#if member.pictureAt}
                  <button
                    class="secondary destructive"
                    onclick={() => removePicture(member)}
                  >
                    {i18n.m.settings.staff.removeThePicture}
                  </button>
                {/if}
                <h3 class="form-heading">{i18n.m.settings.staff.signInTune}</h3>
                <p class="muted">
                  {i18n.t(i18n.m.settings.staff.itPlaysOnSDeviceEach, {
                    name: member.name,
                  })}
                </p>
                <label class="file-link">
                  <Music size={16} aria-hidden="true" />
                  <span>
                    {member.hasTune
                      ? i18n.m.settings.staff.changeTheTune
                      : i18n.m.settings.staff.chooseATune}
                  </span>
                  <input
                    type="file"
                    accept="audio/*"
                    disabled={savingTune}
                    onchange={(event) => chooseTune(event, member)}
                  />
                </label>
                {#if savingTune}<p class="muted" role="status">
                    {i18n.m.settings.staff.savingTheTune}
                  </p>{/if}
                {#if member.hasTune}
                  <div class="row">
                    <button
                      class="secondary"
                      onclick={() => playPreview(member)}
                    >
                      {i18n.m.settings.staff.playIt}
                    </button>
                    <button
                      class="secondary destructive"
                      onclick={() => removeTune(member)}
                    >
                      {i18n.m.settings.staff.removeTheTune}
                    </button>
                  </div>
                {/if}
                <button
                  class="link-button"
                  onclick={() => {
                    preview?.pause();
                    tuneFor = null;
                  }}
                >
                  {i18n.m.common.done}
                </button>
              </div>
            {:else}
              <div class="row staff-primary-actions">
                <button
                  type="button"
                  class="secondary"
                  onclick={() => void runInvite(member.id)}
                >
                  {i18n.m.settings.staff.inviteByPhone}
                </button>
                <button
                  type="button"
                  class="secondary staff-more-toggle"
                  aria-expanded={moreFor === member.id}
                  aria-label={i18n.t(i18n.m.settings.staff.moreOptionsForAria, {
                    name: member.name,
                  })}
                  onclick={() =>
                    (moreFor = moreFor === member.id ? null : member.id)}
                >
                  {i18n.m.common.more}
                  <ChevronDown size={15} aria-hidden="true" />
                </button>
              </div>
              {#if moreFor === member.id}
                <div class="staff-more-panel">
                  <button
                    type="button"
                    class="secondary"
                    onclick={() => {
                      moreFor = null;
                      settingPasswordFor = member.id;
                      cardProblem = null;
                      pendingCheck = null;
                    }}
                  >
                    {i18n.m.settings.staff.setPassword}
                  </button>
                  {#if isOn("BenchStations")}
                    <button
                      type="button"
                      class="secondary"
                      onclick={() => {
                        moreFor = null;
                        changingPinFor = member.id;
                        cardProblem = null;
                        pendingCheck = null;
                      }}
                    >
                      {i18n.m.settings.staff.newPin}
                    </button>
                  {/if}
                  {#if allowNameOnly && !member.isOwner && !member.nameOnly}
                    <button
                      type="button"
                      class="secondary"
                      onclick={() => makeNameOnly(member)}
                    >
                      {i18n.m.settings.staff.signInByNameOnly}
                    </button>
                  {/if}
                  <button
                    type="button"
                    class="secondary"
                    onclick={() => {
                      moreFor = null;
                      tuneFor = member.id;
                    }}
                  >
                    {i18n.m.settings.staff
                      .pictureAndTune}{#if member.hasTune}<span
                        aria-hidden="true"
                      >
                        ♪
                      </span><span class="visually-hidden">
                        {i18n.m.settings.staff.aTuneIsSet}
                      </span>{/if}
                  </button>
                  {#if canBecomeOwner(member)}
                    <button
                      type="button"
                      class="secondary"
                      disabled={savingOwnerId === member.id}
                      onclick={() => (confirmingOwnerFor = member.id)}
                    >
                      <ShieldCheck size={16} aria-hidden="true" />{i18n.m
                        .settings.staff.makeOwner}
                    </button>
                  {:else if member.isOwner && activeOwnersCount > 1}
                    <button
                      type="button"
                      class="secondary"
                      disabled={savingOwnerId === member.id}
                      onclick={() => (confirmingOwnerFor = member.id)}
                    >
                      <ShieldOff size={16} aria-hidden="true" />{i18n.m.settings
                        .staff.removeOwnerAccess}
                    </button>
                  {/if}
                  {#if member.id !== myId}
                    <button
                      type="button"
                      class="secondary destructive staff-left"
                      onclick={() => archive(member)}
                    >
                      {i18n.m.settings.staff.markAsLeft}
                    </button>
                  {/if}
                </div>
              {/if}
              {#if confirmingOwnerFor === member.id}
                <div class="card stack tight">
                  <p>
                    {#if member.isOwner}
                      {i18n.t(
                        i18n.m.settings.staff.removeOwnerAccessFromTheyWill,
                        { name: member.name },
                      )}
                    {:else}
                      {i18n.t(i18n.m.settings.staff.makeAnOwnerTheyWillBe, {
                        name: member.name,
                      })}
                    {/if}
                  </p>
                  <div class="row">
                    <button
                      type="button"
                      disabled={savingOwnerId === member.id}
                      onclick={() => setOwner(member, !member.isOwner)}
                    >
                      {savingOwnerId === member.id
                        ? i18n.m.common.saving
                        : member.isOwner
                          ? i18n.m.settings.staff.confirmRemoval
                          : i18n.m.settings.staff.confirmMakeOwner}
                    </button>
                    <button
                      type="button"
                      class="secondary"
                      disabled={savingOwnerId === member.id}
                      onclick={() => (confirmingOwnerFor = null)}
                    >
                      {i18n.m.common.cancel}
                    </button>
                  </div>
                </div>
              {/if}
            {/if}

            {#if pendingCheck?.memberId === member.id}
              <ConfirmSignIn
                challenge={pendingCheck.challenge}
                onConfirmed={pendingCheck.retry}
                onCancel={() => (pendingCheck = null)}
              />
            {/if}
            {@render answer(member)}
          </div>
        {/each}
      </div>

      {#if staff.some((member) => member.archived)}
        <details class="archived" bind:open={leftOpen}>
          <summary>{i18n.m.settings.staff.peopleWhoHaveLeft}</summary>
          {#each staff.filter((member) => member.archived) as member (member.id)}
            <div class="card stack tight">
              <div class="archived-person-row">
                <strong>{member.name}</strong>
                <div class="row archived-person-actions">
                  {#if !member.nameReplaced}
                    <button
                      class="secondary"
                      onclick={() => welcomeBack(member)}
                    >
                      {i18n.m.settings.staff.welcomeBack}
                    </button>
                  {/if}
                  {#if !member.detailsRemoved}
                    <button
                      class="secondary destructive"
                      onclick={() => erase(member)}
                    >
                      {i18n.m.settings.staff.removePersonalDetails}
                    </button>
                  {/if}
                </div>
              </div>
              {#if member.detailsRemoved}
                <p class="muted">
                  {member.nameReplaced
                    ? i18n.m.settings.staff.personalDetailsRemoved
                    : i18n.m.settings.staff.personalDetailsRemovedTheirNameIs}
                </p>
              {/if}
              {#if pendingCheck?.memberId === member.id}
                <ConfirmSignIn
                  challenge={pendingCheck.challenge}
                  onConfirmed={pendingCheck.retry}
                  onCancel={() => (pendingCheck = null)}
                />
              {/if}
              {@render answer(member)}
            </div>
          {/each}
        </details>
      {/if}
    </section>
  {/if}

  <button class="back mobile-only" onclick={onBack}>
    {i18n.m.common.back}
  </button>
</main>

<style>
  /* A name, a password or a four-digit PIN needs only a short box, however wide the page is. */
  .staff-form :is(input, select) {
    max-width: 24rem;
  }

  .staff-form .pin-box {
    max-width: 9rem;
  }

  .invite-card {
    align-items: flex-start;
    margin-block: 0.35rem 0.5rem;
    padding: 0.9rem 1rem 1rem;
    border: 1px solid var(--line);
    border-radius: 0.6rem;
    background: var(--surface-subtle);
  }

  .invite-heading {
    margin: 0;
  }

  .invite-card .invite-qr {
    align-self: flex-start;
  }

  .archived > .card + .card {
    margin-top: 0.75rem;
  }

  .archived-person-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem 0.75rem;
  }

  .archived-person-actions {
    flex-wrap: wrap;
  }

  .staff-grid {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 0.9rem;
    align-items: start;
  }

  @container page (min-width: 48rem) {
    .staff-grid {
      grid-template-columns: repeat(auto-fill, minmax(min(100%, 24rem), 1fr));
    }
  }

  .staff-primary-actions {
    flex-wrap: wrap;
    gap: 0.5rem;
    margin-top: 0.35rem;
  }

  .staff-more-toggle[aria-expanded="true"] :global(svg) {
    transform: rotate(180deg);
  }

  .staff-more-panel {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 8.5rem), 1fr));
    gap: 0.5rem;
    padding-top: 0.75rem;
    border-top: 1px solid var(--line);
  }

  .staff-more-panel > button {
    min-width: 0;
    padding: 0.35rem 0.72rem;
    font-size: 0.88rem;
  }

  /* Away from the everyday choices, on a line of its own. */
  .staff-more-panel > .staff-left {
    grid-column: 1 / -1;
    justify-self: start;
    margin-top: 0.5rem;
  }
</style>
