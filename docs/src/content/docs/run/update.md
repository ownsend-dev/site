---
title: Update Ownsend
description: "Update an Ownsend install to a new release, from the installer, a Deploy-button copy or a clone."
sidebar:
  order: 7
---

Releases are listed on the [changelog](/changelog/). Updating keeps your data, passkeys and secrets.

## An install made by the installer

Open [the installer](https://install.ownsend.dev/install/) again and sign in: it recognises the Ownsend it made and offers **Update now**, which uploads the new release and applies its migrations. When a release is out, the dashboard's **Update Ownsend** button takes you there.

## A Deploy-button copy or a clone

A Deploy-button copy updates when you pull the new tag into your repository; a clone, with `npm run deploy`.
