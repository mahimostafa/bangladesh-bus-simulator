# 🇧🇩 Bangladesh Bus Simulator (BBS)

**A realistic, browser-based bus simulation experience inspired by the roads, vehicles, and everyday transport culture of Bangladesh.**

<sub>🚧 Under Active Development · Early Development Stage · Not Yet a Playable Full Game</sub>

---

## About the Project

Bangladesh Bus Simulator (BBS) is an ambitious browser-based 3D driving simulation project focused on recreating the experience of driving buses through environments inspired by Bangladesh.

The project aims to combine realistic vehicle handling, immersive environments, authentic Bangladeshi roadside details, and multiple gameplay systems into one accessible experience that runs directly in a modern web browser.

Inspired by the broader bus simulation genre, BBS is being developed as an original project with its own vehicles, environments, gameplay mechanics, and identity.

The goal is not simply to create a bus that moves on a road. It is to build a living simulation experience that captures the atmosphere of travelling across Bangladesh.

**This project is currently under development.** The existing implementation is an early technical foundation, and many of the features described below are planned rather than completed.

## Vision

The long-term vision is to create a detailed Bangladeshi bus simulation where players can:

- Drive different types of buses across environments inspired by Bangladesh.
- Explore roads, highways, towns, and cities.
- Experience realistic driving behaviour and vehicle controls.
- Operate intercity and local bus services.
- Pick up and drop off passengers at designated stops.
- Manage routes, fares, fuel, maintenance, and earnings.
- Customize buses and gradually build their own transport operation.

Whether driving through a busy urban road, travelling along an open highway, or stopping at a roadside tea stall, the experience should feel recognizably Bangladeshi.

## Planned Features

The following features represent the project's intended direction. They are not all implemented yet.

### 🚌 Vehicles and Driving
- Detailed 3D Bangladeshi-inspired buses.
- First-person cockpit and third-person driving cameras.
- Custom vehicle physics and handling.
- Acceleration, braking, reverse, steering, and handbrake.
- Wheel rotation and suspension behaviour.
- Engine sounds, horns, indicators, and lighting.
- Vehicle customization and upgrades.

### 🌍 World and Environments
- 3D environments inspired by real locations in Bangladesh.
- Rural roads, highways, towns, and urban streets.
- Roadside shops, tea stalls, houses, trees, and markets.
- Bangla-inspired road signs and environmental details.
- Dynamic traffic and road interactions.
- Different regions with their own visual identities.

### 🚦 Gameplay and Simulation
- Free-drive exploration.
- Route-based driving and career progression.
- Passenger pickup and drop-off systems.
- Bus stops, terminals, and ticketing.
- Traffic rules and road interactions.
- Fuel consumption, repairs, and maintenance.
- Earnings, progression, and vehicle ownership.

### 🌦️ Immersion
- Day and night cycles.
- Different weather conditions.
- Ambient environmental sounds.
- Traffic and pedestrian activity.
- More detailed vehicle audio and visual effects.

### 🎮 Controls and Accessibility
- Keyboard controls for desktop.
- Touchscreen controls for mobile devices.
- Responsive game interface and HUD.
- Adjustable graphics settings.
- Performance options for different devices.

## Development Roadmap

Development is planned in stages to keep the project maintainable and to make sure core systems work before expanding the game world.

| Milestone | Focus | Status |
|---|---|---|
| M0 | Project foundation and 3D engine setup | 🟡 In Progress |
| M1 | First playable bus-driving prototype | ⚪ Planned |
| M2 | Advanced vehicle systems and physics | ⚪ Planned |
| M3 | Road networks, traffic, and world expansion | ⚪ Planned |
| M4 | Bangladeshi environments and visual authenticity | ⚪ Planned |
| M5 | Passenger, route, career, and economy systems | ⚪ Planned |
| M6 | Weather, day/night, fuel, damage, and immersion | ⚪ Planned |
| M7 | Optimization, mobile support, and public release preparation | ⚪ Planned |

*Milestone statuses will be updated as development progresses.*

## Technology Stack

The project is being developed with modern web technologies and a dedicated 3D engine.

| Technology | Purpose |
|---|---|
| React | Application interface and menus |
| TypeScript | Type-safe application and game systems |
| Vite | Development and build tooling |
| Babylon.js | 3D rendering and game engine |
| GLB / glTF | 3D vehicle and environment assets |
| Vitest | Unit testing |
| Playwright | Browser-based testing, where supported |

The architecture separates the application interface from the 3D simulation engine. This allows game systems such as vehicle physics, input handling, world management, cameras, and audio to evolve independently.

## Current Development State

BBS is in its early foundation stage.

Current development is focused on:

- Establishing the React and TypeScript application.
- Integrating the Babylon.js 3D engine.
- Building the game viewport and scene lifecycle.
- Creating the initial test environment.
- Implementing camera and scene inspection controls.
- Establishing the foundation for future vehicle and world systems.

**The current build should not yet be considered a complete bus simulator.** A proper playable driving experience, detailed bus integration, and the larger simulation systems remain part of the development roadmap.

## Final Game — Where BBS Is Heading

The intended final experience is a browser-based 3D bus simulator featuring a connected world inspired by Bangladesh.

Players should be able to start with a bus, explore different locations, operate passenger routes, and gradually develop their own bus-driving career.

The world is intended to grow beyond a single test road into a collection of connected environments, including:

- **Savar:** A starting environment inspired by local roads and surroundings.
- **Dhaka:** Dense urban roads, terminals, traffic, and city routes.
- **Tangail:** Regional roads and intercity travel.
- **Chattogram:** Urban and highway environments.
- **Sylhet:** Distinct regional landscapes and road environments.
- **Rajshahi:** Regional towns, roads, and routes.

These are long-term world-building goals, not confirmed launch locations.

The final game is intended to bring together:

1. A collection of detailed and original buses.
2. A connected Bangladeshi-inspired road network.
3. Realistic driving and vehicle behaviour.
4. Traffic, passengers, and interactive environments.
5. Route-based career and transport management.
6. A dynamic world with changing weather and time.
7. Desktop and mobile-friendly controls.
8. A polished, optimized browser-based experience.

The ambition is to make BBS feel like more than a driving demo: a complete simulation experience built around the atmosphere and identity of Bangladesh.

## Platform and Performance Goals

- Primary platform: Modern desktop web browsers.
- Additional target: Mobile web browsers.
- Rendering: WebGL 2, with WebGPU support where practical.
- Initial development hardware target: Apple Silicon and comparable desktop hardware.
- Performance objective: A stable 30 FPS minimum target, with 60 FPS as the preferred experience where hardware allows.

Actual performance will depend on device capabilities, scene complexity, and graphics settings.

## Assets and Licensing

BBS is intended to use original or appropriately licensed assets.

- Original models and artwork will be preferred.
- Third-party assets must have compatible usage permissions.
- Asset sources and licensing information should be documented.
- Proprietary assets from other bus simulation games will not be extracted or redistributed.

## Project Status and Contributions

This is an independent project under active development.

The architecture, gameplay systems, visual direction, and feature scope may evolve as development progresses.

At this stage, the repository primarily documents and tracks the development of the project. Contribution guidelines and issue templates may be introduced when the project reaches a more stable stage.

## Disclaimer

Bangladesh Bus Simulator is an independent development project. It is not affiliated with or endorsed by any existing bus simulation game, publisher, or vehicle manufacturer.

Any real-world locations, brands, vehicles, or transport references used in the project will be represented subject to applicable rights and permissions.

---

<p align="center">
  **Bangladesh Bus Simulator (BBS)**  
  <em>Bringing the roads of Bangladesh to the browser.</em>
</p>
