---
title: Privacy
permalink: /privacy/
description: What VISI collects on visiutrgv.org and in its emails, and how to have it deleted.
---
# Privacy

VISI is a Texas nonprofit. This page covers visiutrgv.org and the emails we send. We collect as little as we can, we never sell or share it for marketing, and we don't use advertising or tracking cookies.

_Last updated December 9, 2026._

## The IoC digest and VISI Daily emails

When you sign up for the IoC digest on the [Threat Intelligence page](/research/threat-intelligence/) or for [VISI Daily](/newsletter/), we keep:

- your email address
- when you signed up and confirmed
- which emails you've been sent, so nobody gets the same issue twice
- for VISI Daily, the topics, technology and sector you pick, if you pick any

We also see the IP address your sign-up came from, but only to limit sign-ups per address. It is held in memory for an hour and never saved with your subscription.

Nothing is sent until you click the link in the confirmation email. If you don't confirm within three days, we delete the sign-up.

The emails have no tracking pixels and no tracked links, so we don't know whether you open them or what you click.

**Unsubscribing deletes your address** and anything you picked. Use the one-click link at the bottom of any email. If an address bounces permanently or someone marks an email as spam, we delete it and keep only a one-way hash (SHA-256) of it, so the sign-up form can't be used to mail that address again.

We send the emails through Amazon Simple Email Service (Amazon SES), which handles your address only to deliver them.

## Threat feed API keys

When you ask for an API key for our [threat intelligence feed]({{ site.hub_url }}/feed), we keep:

- your email address
- a one-way hash (SHA-256) of your key, never the key itself
- when the key was issued, and the hour it was last used

We count requests per key for an hour, in memory, to enforce the rate limit. Key links we email work once, for three days; if one isn't used, we delete the request. To delete your key, use the revoke command on the feed page or email us.

## Contact and support requests

When you use the [contact and support form](/support/), we keep your name, email address and message so we can answer you. The requests go into our help desk, Atlassian Jira Service Management. The form uses Cloudflare Turnstile to block spam.

## Browsing the site

The site is served through Cloudflare, which keeps standard request logs (IP address, page and browser) for security and reliability. We don't run analytics on the site.

Your browser stores two small settings for this site, and they never leave your device:

- your light or dark theme
- whether you've already seen the IoC digest sign-up prompt

## Your choices

To see, correct or delete what we have about you, email [{{ site.support.fallback_email }}](mailto:{{ site.support.fallback_email }}). We answer within 30 days.
