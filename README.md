# Camera day card

A private Home Assistant card showing whom the cameras saw on a day, from Frigate. Finnish texts only, YAML config, no
editor.

## What it shows

The pictures of a day's visits are all in view at once, the newest first and the largest where there is room. A visit is
one or more of Frigate's review items on one camera, less than ten minutes apart. Up to nine fit. With more, the ninth
place shows how many are left and leads to them. A tap enlarges a picture, and the arrows on it go through the rest.

Under the pictures is the day from midnight to midnight, a lane for each place. Moving a pointer or a finger along the
lanes shows the visit nearest to it, and a tap or a lifted finger keeps it enlarged. A shaded stretch is when nobody was
home, and a hatched one when the lane's cameras were down. Drops less than ten minutes apart are drawn as one, and a lone
one under three minutes isn't drawn.

The pills choose what is shown:

- **Ihmiset:** alerts with a person
- **Omat:** the same, when seen as someone of the household left or came home. With Ihmiset chosen they are dimmed on the
  lanes and left out of the pictures.
- **Autot:** alerts with a car and no person
- **Haukut:** barking

Nobody is recognized. Someone is one of the household when `people` leave from 2 minutes before to 15 minutes after they
are seen, or come home from 10 minutes before to 5 minutes after.

## Config

```yaml
type: custom:camera-day-card
people: # whose moves count as the household's own
  - person.matti
lanes:
  - name: Ovi
    cameras: # Frigate's name of each camera, and the name shown on its pictures
      front_door: Ovi
  - name: Mökki
    home: false # elsewhere, so moves at home mean nothing here
    cameras:
      cabin_yard: Piha
      cabin_shed: Vaja
days: 14 # optional, how many days the arrows reach, today included
rows: 7 # optional, the card's height in rows of a sections view, 6 to 12
title: Kamerat # optional
icon: mdi:cctv # optional
instance: frigate # optional, the Frigate integration's instance
```

`days` is at most what both Frigate keeps of its review items and Home Assistant of its history (`purge_keep_days`). A day
past either looks like one when nothing happened.

## Where it gets its data

- The review items and tracked objects come through the Frigate integration's WebSocket commands
  (`frigate/reviews/get`, `frigate/events/get`), and today's are asked for again every minute.
- The people's and the cameras' states come from the recorder. A camera's entity is `camera.frigate_<name>`.
- A picture is the snapshot of the visit's largest and surest object, moved so that the object is in the middle. Once
  Frigate has deleted it, the review item's own small picture is shown instead. Their addresses are signed by Home
  Assistant, so they work wherever it does.

## Development

`npm run check` type-checks, lints, tests and builds `dist/camera-day-card.js`. Deploy it with
`deploy-card.sh camera-day-card` from the `ha-development` skill, then bump `?v=` in its dashboard resource.
