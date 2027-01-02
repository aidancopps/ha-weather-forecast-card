# CHANGELOG

<!-- version list -->

## v1.6.0 (2027-01-02)

### Features

- Support high and low temperature entities in current weather
  ([`439422c`](https://github.com/aidancopps/ha-weather-forecast-card/commit/439422ce0d6954b2864bdc61c1f7043e10ceb279))


## v1.5.0 (2027-01-02)

### Features

- Add large current weather layout and daily/hourly tabs
  ([`4092171`](https://github.com/aidancopps/ha-weather-forecast-card/commit/40921717f14d192bc2032ec226a0e2d8aa231fb7))


## v1.4.0 (2027-01-02)

### Features

- Show weather warnings, forecast description and UV protection times
  ([`c38f948`](https://github.com/aidancopps/ha-weather-forecast-card/commit/c38f9486eea00f7553ba0ed3642e6ea73a24b3cd))


## v1.3.0 (2027-01-02)

### Bug Fixes

- Day and night where the sun doesn't rise or set
  ([`4c2bf06`](https://github.com/aidancopps/ha-weather-forecast-card/commit/4c2bf06c2ab1e62a0517e71a22ddea5d79f85d3b))

- Pin @lezer/lr to 1.4.10 to restore the Parcel build
  ([`2d635a2`](https://github.com/aidancopps/ha-weather-forecast-card/commit/2d635a2351e7f443ff7890e1caab3c4917787437))

### Chores

- Bump actions/checkout from 6 to 7
  ([`f1f8624`](https://github.com/aidancopps/ha-weather-forecast-card/commit/f1f8624879cb0f90bd707bd802b7043f826ce5f3))

- Bump actions/setup-node from 5 to 7
  ([`2a8fbe5`](https://github.com/aidancopps/ha-weather-forecast-card/commit/2a8fbe5824afbc089f11547ada17d35efb3ad7c3))

- Bump chart.js from 4.5.1 to 4.6.4
  ([#11](https://github.com/aidancopps/ha-weather-forecast-card/pull/11),
  [`0ac6c2d`](https://github.com/aidancopps/ha-weather-forecast-card/commit/0ac6c2d5958a09397ab127eb5275e597c63f0229))

- Bump happy-dom from 20.10.6 to 21.0.4
  ([#5](https://github.com/aidancopps/ha-weather-forecast-card/pull/5),
  [`50972b2`](https://github.com/aidancopps/ha-weather-forecast-card/commit/50972b254960336a52124055045b0bf5b3d16c58))

- Bump home-assistant-js-websocket from 9.6.0 to 9.11.0
  ([#6](https://github.com/aidancopps/ha-weather-forecast-card/pull/6),
  [`8b49441`](https://github.com/aidancopps/ha-weather-forecast-card/commit/8b49441efb8d3d01e2f0543c9a6d99aa80e0b476))

- Bump memoize-one from 6.0.0 to 7.0.0
  ([#7](https://github.com/aidancopps/ha-weather-forecast-card/pull/7),
  [`36a6af3`](https://github.com/aidancopps/ha-weather-forecast-card/commit/36a6af333fbd4795a114c2db9c421e808cb47f9c))

- Bump pnpm/action-setup from 5 to 6
  ([`511a497`](https://github.com/aidancopps/ha-weather-forecast-card/commit/511a497533762d012b9c5f3dea8511f64ee37480))

- Bump suncalc from 1.9.0 to 2.1.4
  ([`851d0c8`](https://github.com/aidancopps/ha-weather-forecast-card/commit/851d0c8f6feaabd1a4ceabec35c047de5846b08d))

- Bump typescript-eslint from 8.61.1 to 8.77.0
  ([#10](https://github.com/aidancopps/ha-weather-forecast-card/pull/10),
  [`eb3261f`](https://github.com/aidancopps/ha-weather-forecast-card/commit/eb3261f8e1740b8de96f6190c3e49170288a157a))

- Bump vitest from 4.1.9 to 5.1.2
  ([#9](https://github.com/aidancopps/ha-weather-forecast-card/pull/9),
  [`e3aba6d`](https://github.com/aidancopps/ha-weather-forecast-card/commit/e3aba6da1d59c939e6df208ef27c1d4bed83d540))

- Prepare for next development iteration
  ([`10f0f8b`](https://github.com/aidancopps/ha-weather-forecast-card/commit/10f0f8b4329c3767c8af97bdc75e00896f1c7015))

- Use pull_request trigger for Dependabot auto-merge
  ([`e6bd897`](https://github.com/aidancopps/ha-weather-forecast-card/commit/e6bd8976ad03317ce11152beb0ed76ba8ca6c709))

### Continuous Integration

- Build dist bundle before running HACS Action
  ([`666f77f`](https://github.com/aidancopps/ha-weather-forecast-card/commit/666f77f34d9bb87ed292d2721575a0fb41869f4f))

- Merge Dependabot PRs only after checks pass
  ([`6055a7f`](https://github.com/aidancopps/ha-weather-forecast-card/commit/6055a7f40a64898c2740eae7d94a40a63e920a8d))

- Release automatically on merge to main
  ([`81f888b`](https://github.com/aidancopps/ha-weather-forecast-card/commit/81f888b072d32fd461083acda6fa60c2bed43fd9))

- Revert unnecessary build steps from HACS Action workflow
  ([`54886d6`](https://github.com/aidancopps/ha-weather-forecast-card/commit/54886d670a3314887ccd42d86241d761ba16b998))

- Update repository workflows and Dependabot config
  ([`99246a7`](https://github.com/aidancopps/ha-weather-forecast-card/commit/99246a7afa8cb7db65236f230306605399b46b9a))

### Features

- Wrap long attribute values to show the full text
  ([`601b1c1`](https://github.com/aidancopps/ha-weather-forecast-card/commit/601b1c18fb745be6298fb4936d462b0fb474ade8))

### Testing

- Wait for forecast data instead of a fixed time
  ([`3bd3f61`](https://github.com/aidancopps/ha-weather-forecast-card/commit/3bd3f617b4718e69985e971fbd65b4c7add80ce4))


## v1.2.0 (2027-01-01)

- Initial Release
