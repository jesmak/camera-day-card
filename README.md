# Camera day card

Home Assistant dashboard card for what Frigate's cameras saw on a day, with a picture of every visit at once and
timelines of when each one was.

[![GitHub Release][releases-shield]][releases] [![GitHub Release Date][release-date-shield]][releases] [![Downloads][downloads-shield]][releases] [![Marketplace][marketplace-shield]][marketplace] [![License][license-shield]](LICENSE)

<p>
  <picture>
    <source
      media="(prefers-color-scheme: dark)"
      srcset="https://raw.githubusercontent.com/jesmak/camera-day-card/main/docs/images/people-dark.png"
    />
    <img
      src="https://raw.githubusercontent.com/jesmak/camera-day-card/main/docs/images/people-light.png"
      width="400"
      alt="Drawn pictures of the four people three cameras saw today, each with its time and camera, buttons for the types to show, and a timeline for each camera with the hours nobody was home shaded"
    />
  </picture>
  <picture>
    <source
      media="(prefers-color-scheme: dark)"
      srcset="https://raw.githubusercontent.com/jesmak/camera-day-card/main/docs/images/types-dark.png"
    />
    <img
      src="https://raw.githubusercontent.com/jesmak/camera-day-card/main/docs/images/types-light.png"
      width="400"
      alt="The same day with every type turned on, the pictures and the timelines telling people, the household, cars, dogs, cats and barking apart by icon and colour"
    />
  </picture>
</p>

The pictures in these screenshots are drawn. On your dashboard they are your cameras' own.

## What is it?

A custom card that answers who came by today. [Frigate](https://frigate.video) finds people, cars, animals and sounds in
the pictures of your cameras, and this card shows a whole day of them in one place. Every visit has its picture, the
newest first, and the timelines under them show when each one was, when nobody was home and when a camera was offline.

Buttons on the card turn each type of sighting on and off. The types come from Frigate's own settings, so the card
offers what your cameras track and listen for. It can also tell the household's comings and goings from everyone else's.

The day selection, the type selection and the timelines can each be left out, down to a card of nothing but pictures.

The card needs the [Frigate integration](https://github.com/blakeblackshear/frigate-hass-integration) 5.15 or newer, and
Frigate 0.17 or newer. An older Frigate leaves out the visits already marked as reviewed in it.

## Installation

### With the Marketplace

1. Open Settings › Marketplace, choose Add from link and paste `https://github.com/jesmak/camera-day-card`
2. Open Camera day card in the Marketplace and choose Install
3. Refresh your browser

### Manual

1. Take `dist/camera-day-card.js` from the source code of the [latest release][releases] and copy it to the
   `config/www` folder of your Home Assistant installation
2. In Home Assistant settings, open dashboards, click the three dots at the top right and open resources
3. Add a new resource with the path `/local/camera-day-card.js` and type JavaScript
4. Refresh your browser

## Options

Every option can be set in the card's visual editor.

| Name           | Type   | Description                                                                                                       | Default             |
| -------------- | ------ | ----------------------------------------------------------------------------------------------------------------- | ------------------- |
| `type`         | string | `custom:camera-day-card`                                                                                          | required            |
| `cameras`      | list   | The cameras, each an entity of the Frigate integration, or an object ([below](#cameras))                          | required            |
| `title`        | string | Replaces the default title. A title of a space, or an empty one in YAML, hides it                                 | Cameras             |
| `icon`         | string | The icon before the title. `""` is no icon                                                                        | `mdi:cctv`          |
| `people`       | list   | The person entities whose comings and goings are the household's own ([below](#the-household))                    |                     |
| `hide`         | list   | The parts left out, any of `days`, `kinds` and `timelines`                                                        |                     |
| `days`         | number | How many days can be looked at, today included, from 1 to 90. Without the day selection the card shows only today | `10`                |
| `picture_rows` | number | The pictures' height in rows of a sections view, from 2 to 10                                                     | `4`                 |
| `kinds`        | object | Settings for the types of sighting, by Frigate's label for each ([below](#types))                                 | see [Types](#types) |

### Cameras

A camera written as an object takes these:

| Name       | Type    | Description                                                                                              | Default           |
| ---------- | ------- | -------------------------------------------------------------------------------------------------------- | ----------------- |
| `entity`   | string  | The camera's entity                                                                                      | required          |
| `name`     | string  | The name shown on its pictures and its timeline                                                          | the camera's name |
| `timeline` | string  | The name of the timeline it is on. Cameras with the same one share it                                    | one of its own    |
| `home`     | boolean | `false` for a camera somewhere else, such as a cottage, where the household's moves at home mean nothing | `true`            |

### Types

`kinds` has an entry for each type whose settings you change, named by Frigate's label, such as `person`, `car` or
`bark`. The household's own is `own`.

| Name          | Type    | Description                                                                                                  | Default                                          |
| ------------- | ------- | ------------------------------------------------------------------------------------------------------------ | ------------------------------------------------ |
| `shown`       | boolean | Whether the type is on when the card opens. Without the type selection, whether it is shown at all           | `true` for the first type, otherwise `false`     |
| `offered`     | boolean | Whether the type has a button on the card. Without one, it stays as `shown` has it                           | `true`                                           |
| `icon`        | string  | The type's icon                                                                                              | by the type                                      |
| `color`       | string  | The type's colour, one of Home Assistant's colour names, such as `deep-orange`, or any CSS colour            | by the type                                      |
| `alerts_only` | boolean | Counts only what Frigate made an alert of, not its detections. The household follows the setting of `person` | `true` for `person` and `car`, otherwise `false` |

## What it shows

- **The pictures** of the day's visits, the newest first. A visit is one or more of Frigate's review items of a type on
  one camera, less than ten minutes apart. Up to nine fit at once, or six when `picture_rows` is 2. With more, the last
  place shows how many are left and leads to them. A tap enlarges a picture, and its arrows go through the rest.
- **The type buttons**, each turning one type on or off. Several can be on at once, and then the pictures carry the
  type's icon. What is turned on lasts until the page is loaded again.
- **The timelines** from midnight to midnight, one for each camera or for the cameras that share one. The marks are in
  the types' colours. Moving a pointer or a finger along one shows its visit nearest to that time, or another timeline's
  when it has none, and a tap keeps the visit enlarged. With the keyboard, the arrow keys go from visit to visit and
  Escape returns to all the pictures.
- **When nobody was home** is shaded on the timelines, and the time of a person seen then is in the warning colour. This
  needs the household's `people`. A camera somewhere else has neither.
- **When a camera was offline** is hatched. Drops less than ten minutes apart are drawn as one, and a lone one under three
  minutes isn't drawn. Cameras that share a timeline are hatched only while all of them are offline.

<p>
  <picture>
    <source
      media="(prefers-color-scheme: dark)"
      srcset="https://raw.githubusercontent.com/jesmak/camera-day-card/main/docs/images/picture-dark.png"
    />
    <img
      src="https://raw.githubusercontent.com/jesmak/camera-day-card/main/docs/images/picture-light.png"
      width="510"
      alt="One visit enlarged, a person with a parcel at the front door in the evening, its mark on the timeline in the primary colour"
    />
  </picture>
</p>

### The types on offer

The card offers a type for every object the chosen cameras track and every sound they listen for in Frigate's settings.
A label added to Frigate's settings gets a button by itself, turned off until you turn it on. The first type, usually
people, is on from the start. The card finds the labels from the integration's occupancy and sound sensors, so a label
whose sensors are all disabled in Home Assistant isn't offered.

A sighting with several labels is shown once, as the first of its types that is on. A car someone steps out of is a
person, or a car while people are turned off.

Frigate makes alerts of people and cars unless it is told otherwise, and detections of the rest. If your settings make
only detections of cars, turn off `alerts_only` for `car`, or the card has none to show.

### The household

Choose the people who live with you as `people`, and their visits get a type of their own, turned off at first. Nobody is
recognized from the pictures. A person seen is taken as one of the household when one of the people chosen leaves home
from 2 minutes before the sighting to 15 minutes after it, or comes home from 10 minutes before it to 5 minutes after.
Someone else at the door at that very time counts as one of them too.

While the type is off, the household's visits aren't among the people either.

## Sizes

The card takes a whole section. Its height follows from its options, in whole rows of a sections view, and is the same on
other kinds of views. It has the rows of `picture_rows`, and about as many more as the parts shown need. With three
timelines and everything shown, the default is 7 rows. With every part hidden it is 5. What is left over from rounding
goes to the pictures.

<p>
  <picture>
    <source
      media="(prefers-color-scheme: dark)"
      srcset="https://raw.githubusercontent.com/jesmak/camera-day-card/main/docs/images/pictures-dark.png"
    />
    <img
      src="https://raw.githubusercontent.com/jesmak/camera-day-card/main/docs/images/pictures-light.png"
      width="510"
      alt="The card with only its title and the pictures of the day's four people"
    />
  </picture>
</p>

## Examples

### Two cameras and the household

```yaml
type: custom:camera-day-card
cameras:
  - camera.front_door
  - camera.driveway
people:
  - person.emma
  - person.noah
```

### Home and a cottage, the cottage's cameras on one timeline

```yaml
type: custom:camera-day-card
cameras:
  - camera.front_door
  - entity: camera.cottage_yard
    name: Yard
    timeline: Cottage
    home: false
  - entity: camera.cottage_shed
    name: Shed
    timeline: Cottage
    home: false
people:
  - person.emma
```

### Only today's pictures of people and dogs

```yaml
type: custom:camera-day-card
cameras:
  - camera.garden
hide:
  - days
  - kinds
  - timelines
picture_rows: 3
kinds:
  person:
    shown: true
  dog:
    shown: true
```

### Types of your own look

```yaml
type: custom:camera-day-card
cameras:
  - camera.driveway
kinds:
  car:
    shown: true
    icon: mdi:car-sports
    color: red
  bird:
    offered: false
```

## Data

The visits and the pictures come from your own Frigate, through its Home Assistant integration, and are asked for again
every minute while the card shows today. Who was home and when a camera was offline come from Home Assistant's recorder.
The card sends nothing anywhere else. It is an unofficial card, not affiliated with or endorsed by Frigate.

How far back the card can show is up to both. Frigate deletes its review items and snapshots as its own settings say, and
the recorder keeps ten days unless `purge_keep_days` says otherwise. A day Frigate no longer has looks like one when
nothing happened. A day only the recorder has lost shows its visits, but not when nobody was home or a camera was
offline, and the household's visits are among the people. Set `days` to no more than what both keep. When a snapshot is
gone but the review item isn't, the item's own small picture is shown.

The pictures are as private as they are in Home Assistant. Their addresses are signed for a day and work only through
your Home Assistant.

## Translating

The card's texts are in `src/localize/languages/`, one JSON file per language, named by its language code, such as
`en.json` and `fi.json`. To add a language, copy `en.json` to the new language's code, such as `sv.json`, and translate
the values. A file may name a region, such as `pt-br.json`. It is used for `pt-BR`, falling back to a file for the
language alone (`pt.json`), and then to English. Nothing else needs changing. The card finds the file by itself and uses
it when Home Assistant is set to that language.

| Language | State      |
| -------- | ---------- |
| English  | Up to date |
| Finnish  | Up to date |

A text left out falls back to English. A label of Frigate's that has no name in `kinds` is shown as Frigate has it. The
names of the days and the clock come from the browser, in Home Assistant's language.

## Development

Requires Node 22.13 or newer.

```
npm install
npm run check
```

`npm run check` typechecks, lints, checks formatting, runs the tests and builds `dist/camera-day-card.js`, which is the
file the Marketplace installs and is committed to the repository.

| Path                      | What it contains                                                            |
| ------------------------- | --------------------------------------------------------------------------- |
| `src/camera-day-card.ts`  | The card itself                                                             |
| `src/editor.ts`           | The visual editor                                                           |
| `src/day.ts`              | The day's visits, the household's among them, and when a camera was offline |
| `src/kinds.ts`            | The types of sighting, found from the Frigate integration's entities        |
| `src/types.ts`            | The options, the timelines and the card's height                            |
| `src/format.ts`           | Times and dates in the viewer's language and time zone                      |
| `src/zone.ts`             | The calendar days of a time zone                                            |
| `src/look.ts`             | The look shared with the author's other cards                               |
| `src/side-scroll.ts`      | Rows of buttons that scroll sideways, shared the same way                   |
| `src/editor-parts.ts`     | The editor's parts, shared the same way                                     |
| `src/localize/languages/` | The card's texts, one JSON file per language                                |
| `docs/screenshots.mjs`    | Draws the made-up day the README's screenshots are taken of                 |
| `tests/`                  | Tests, run with vitest                                                      |

## Contributing

Pull requests are welcome. Open them against the `dev` branch, where the work for the next release is collected.
`main` holds the latest release and moves only when a new one is made, so this README always describes the released
version.

## Support

Hey dude! Help me out for a couple of :beers: or a :coffee:!

<a href="https://www.buymeacoffee.com/jesmak"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-black.png" height="40" alt="Buy me a coffee"></a>

## License

MIT, see [LICENSE](LICENSE).

[releases-shield]: https://img.shields.io/github/release/jesmak/camera-day-card.svg?style=for-the-badge
[release-date-shield]: https://img.shields.io/github/release-date/jesmak/camera-day-card?style=for-the-badge
[releases]: https://github.com/jesmak/camera-day-card/releases
[downloads-shield]: https://img.shields.io/github/downloads/jesmak/camera-day-card/total.svg?style=for-the-badge
[marketplace-shield]: https://img.shields.io/badge/Marketplace-Custom-orange.svg?style=for-the-badge
[marketplace]: https://my.home-assistant.io/redirect/marketplace_repository/?owner=jesmak&repository=camera-day-card&category=plugin
[license-shield]: https://img.shields.io/github/license/jesmak/camera-day-card.svg?style=for-the-badge
