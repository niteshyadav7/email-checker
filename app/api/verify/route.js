import dns from "dns";
import net from "net";

// ─── Disposable Email Domains ────────────────────────────────────────────────
const DISPOSABLE_DOMAINS = new Set([
  "mailinator.com","guerrillamail.com","tempmail.com","throwaway.email",
  "yopmail.com","sharklasers.com","guerrillamailblock.com","grr.la",
  "dispostable.com","mailnesia.com","trashmail.com","tempr.email",
  "discard.email","fakeinbox.com","maildrop.cc","harakirimail.com",
  "jetable.org","mytemp.email","temp-mail.org","temp-mail.io",
  "getnada.com","emailondeck.com","33mail.com","mailcatch.com",
  "inboxbear.com","spamgourmet.com","mintemail.com","tempail.com",
  "burnermail.io","emailfake.com","crazymailing.com","armyspy.com",
  "dayrep.com","einrot.com","fleckens.hu","gustr.com","jourrapide.com",
  "rhyta.com","superrito.com","teleworm.us","10minutemail.com",
  "10minutemail.net","20minutemail.com","20minutemail.it",
  "trashmail.me","trashmail.net","wegwerfmail.de","wegwerfmail.net",
  "mohmal.com","emailtemp.org","binkmail.com","bobmail.info"
]);

// ─── Role Account Prefixes ──────────────────────────────────────────────────
const ROLE_PREFIXES = new Set([
  "admin","administrator","postmaster","webmaster","hostmaster",
  "info","support","sales","contact","help","abuse","noreply",
  "no-reply","mailer-daemon","marketing","team","office","billing",
  "accounts","hr","jobs","careers","press","media","feedback",
  "security","compliance","legal","operations","ops"
]);

// ─── Email Syntax Validation ────────────────────────────────────────────────
function validateSyntax(email) {
  if (!email || typeof email !== "string") {
    return { is_valid_syntax: false, domain: "", username: "", suggestion: "" };
  }

  const trimmed = email.trim().toLowerCase();
  // RFC 5322 simplified
  const re = /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)*$/;

  const atIdx = trimmed.lastIndexOf("@");
  if (atIdx < 1) {
    return { is_valid_syntax: false, domain: "", username: trimmed, suggestion: "" };
  }

  const username = trimmed.slice(0, atIdx);
  const domain = trimmed.slice(atIdx + 1);

  return {
    is_valid_syntax: re.test(trimmed) && domain.includes("."),
    domain,
    username,
    suggestion: ""
  };
}

// ─── MX Record Lookup ───────────────────────────────────────────────────────
function lookupMX(domain) {
  return new Promise((resolve) => {
    dns.resolveMx(domain, (err, addresses) => {
      if (err || !addresses || addresses.length === 0) {
        resolve({ accepts_mail: false, records: [] });
      } else {
        const sorted = addresses.sort((a, b) => a.priority - b.priority);
        resolve({
          accepts_mail: true,
          records: sorted.map((r) => ({
            exchange: r.exchange,
            priority: r.priority
          }))
        });
      }
    });
  });
}

// ─── SMTP Handshake ─────────────────────────────────────────────────────────
function smtpCheck(mxHost, email, fromEmail = "verify@example.com") {
  return new Promise((resolve) => {
    const result = {
      can_connect_smtp: false,
      is_deliverable: false,
      is_catch_all: false,
      has_full_inbox: false,
      is_disabled: false,
      smtp_reply: ""
    };

    const timeout = 10000; // 10 seconds
    let buffer = "";
    let step = 0; // 0=banner, 1=EHLO, 2=MAIL FROM, 3=RCPT TO, 4=QUIT
    let resolved = false;

    function finish() {
      if (!resolved) {
        resolved = true;
        try { socket.destroy(); } catch (_) {}
        resolve(result);
      }
    }

    let socket;
    try {
      socket = net.createConnection({ host: mxHost, port: 25, timeout });
    } catch (_) {
      resolve(result);
      return;
    }

    socket.setTimeout(timeout);
    socket.setEncoding("utf8");

    socket.on("timeout", finish);
    socket.on("error", finish);
    socket.on("close", finish);

    socket.on("data", (data) => {
      buffer += data;
      // Wait for complete response line(s) ending with \r\n
      if (!buffer.includes("\r\n") && !buffer.includes("\n")) return;

      const lines = buffer.split(/\r?\n/);
      // Last element may be incomplete
      buffer = lines.pop() || "";

      for (const line of lines) {
        if (!line.trim()) continue;
        const code = parseInt(line.substring(0, 3), 10);

        // Multi-line responses (e.g. "250-...")
        if (line.length > 3 && line[3] === "-") continue;

        if (step === 0) {
          // Banner
          if (code >= 200 && code < 400) {
            result.can_connect_smtp = true;
            step = 1;
            socket.write(`EHLO verify.local\r\n`);
          } else {
            result.smtp_reply = line;
            finish();
            return;
          }
        } else if (step === 1) {
          // EHLO response
          if (code >= 200 && code < 400) {
            step = 2;
            socket.write(`MAIL FROM:<${fromEmail}>\r\n`);
          } else {
            result.smtp_reply = line;
            finish();
            return;
          }
        } else if (step === 2) {
          // MAIL FROM response
          if (code >= 200 && code < 400) {
            step = 3;
            socket.write(`RCPT TO:<${email}>\r\n`);
          } else {
            result.smtp_reply = line;
            finish();
            return;
          }
        } else if (step === 3) {
          // RCPT TO response
          result.smtp_reply = line;
          if (code === 250) {
            result.is_deliverable = true;
          } else if (code === 550 || code === 551 || code === 553 || code === 554) {
            result.is_deliverable = false;
            if (line.toLowerCase().includes("disabled") || line.toLowerCase().includes("inactive")) {
              result.is_disabled = true;
            }
          } else if (code === 552) {
            result.has_full_inbox = true;
          } else if (code === 421) {
            // Rate limited or temporarily rejected
            result.is_deliverable = false;
          } else if (code === 452) {
            result.has_full_inbox = true;
          }
          step = 4;
          socket.write("QUIT\r\n");
        } else if (step === 4) {
          finish();
          return;
        }
      }
    });
  });
}

// ─── Catch-All Detection ────────────────────────────────────────────────────
function catchAllCheck(mxHost, domain) {
  const randomUser = `verify-catchall-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  const fakeEmail = `${randomUser}@${domain}`;
  return smtpCheck(mxHost, fakeEmail).then((res) => res.is_deliverable);
}

// ─── Determine Reachability ─────────────────────────────────────────────────
function determineReachability({ syntax, mx, smtp, misc }) {
  if (!syntax.is_valid_syntax) return "invalid";
  if (!mx.accepts_mail) return "invalid";
  if (misc.is_disposable) return "risky";
  if (!smtp.can_connect_smtp) return "unknown";
  if (smtp.is_disabled) return "invalid";
  if (smtp.has_full_inbox) return "risky";
  if (smtp.is_deliverable) {
    if (smtp.is_catch_all) return "risky";
    if (misc.is_role_account) return "risky";
    return "safe";
  }
  return "invalid";
}

// ─── POST Handler ───────────────────────────────────────────────────────────
export async function POST(request) {
  try {
    const body = await request.json();
    const email = (body.to_email || body.email || "").trim().toLowerCase();

    if (!email) {
      return Response.json(
        { error: "Missing email address" },
        { status: 400 }
      );
    }

    // 1. Syntax check
    const syntax = validateSyntax(email);

    // 2. Misc checks
    const misc = {
      is_disposable: syntax.is_valid_syntax ? DISPOSABLE_DOMAINS.has(syntax.domain) : false,
      is_role_account: syntax.is_valid_syntax ? ROLE_PREFIXES.has(syntax.username.split("+")[0]) : false,
      gravatar_url: null,
      haveibeenpwned: null
    };

    // Early return for invalid syntax
    if (!syntax.is_valid_syntax) {
      return Response.json({
        input: email,
        is_reachable: "invalid",
        syntax,
        mx: { accepts_mail: false, records: [] },
        smtp: {
          can_connect_smtp: false,
          is_deliverable: false,
          is_catch_all: false,
          has_full_inbox: false,
          is_disabled: false,
          smtp_reply: ""
        },
        misc
      });
    }

    // 3. MX lookup
    const mx = await lookupMX(syntax.domain);

    // Early return for no MX
    if (!mx.accepts_mail) {
      return Response.json({
        input: email,
        is_reachable: "invalid",
        syntax,
        mx,
        smtp: {
          can_connect_smtp: false,
          is_deliverable: false,
          is_catch_all: false,
          has_full_inbox: false,
          is_disabled: false,
          smtp_reply: "No MX records found"
        },
        misc
      });
    }

    // 4. SMTP handshake
    const mxHost = mx.records[0].exchange;
    let smtp;
    try {
      smtp = await smtpCheck(mxHost, email);
    } catch (_) {
      smtp = {
        can_connect_smtp: false,
        is_deliverable: false,
        is_catch_all: false,
        has_full_inbox: false,
        is_disabled: false,
        smtp_reply: "Connection failed — port 25 may be blocked by your ISP"
      };
    }

    // 5. Catch-all check (only if SMTP connected and delivered)
    if (smtp.can_connect_smtp && smtp.is_deliverable) {
      try {
        const isCatchAll = await catchAllCheck(mxHost, syntax.domain);
        smtp.is_catch_all = isCatchAll;
      } catch (_) {
        smtp.is_catch_all = false;
      }
    }

    // 6. Final reachability
    const is_reachable = determineReachability({ syntax, mx, smtp, misc });

    return Response.json({
      input: email,
      is_reachable,
      syntax,
      mx,
      smtp,
      misc
    });
  } catch (err) {
    return Response.json(
      { error: "Internal server error", message: err.message },
      { status: 500 }
    );
  }
}
