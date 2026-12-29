# Workspace layout

## Login screen

One card in the middle of the page, narrow enough for a phone: the title, the
username, the password, the message when this person cannot record an offer, and the
button.

## Signed-in screens

The offer screen is the only one. It follows `constitution/workspace-page-layout.mdc`: a
header slot with the title, and a content slot with one card holding the form for one
offer. There are no separate components for the two slots.
