# Vortekia

Vortekia is a desktop app for running a theme park. Guests can browse rides, restaurants, and shops or buy souvenirs. Staff sign in to role-specific screens to assign ride operators, manage menus and stock, track lost items, and handle maintenance reports.

The interface uses React and TypeScript. Tauri connects it to Rust commands, which use SeaORM to read and write data in MySQL.

## Run locally

Install Node.js with npm, Rust with Cargo, and MySQL. On Windows, set up the [Tauri prerequisites](https://v2.tauri.app/start/prerequisites/), including the Microsoft C++ Build Tools and WebView2.

1. Start a local MySQL server, create an empty database named `vortekia`, and grant a development user access to it.
2. Set `DATABASE_URL` in your shell using the format `mysql://USER:PASSWORD@localhost:3306/vortekia`. The migrator and app inherit that value from the shell. Run the migrator from the repository root.

   ```sh
   cargo run --manifest-path Code/src-tauri/migration/Cargo.toml -- up
   ```

3. Install the frontend dependencies and launch the desktop window.

   ```sh
   cd Code
   npm ci
   npm run tauri dev
   ```

The migrations create the schema. Add local customer and staff records before trying sign-in. To let Vortekia create demo staff records, set `VORTEKIA_DEMO_PASSWORD` in the same shell on the first launch of a disposable database. Unset it after seeding.

Production packaging runs the TypeScript build first. On the current revision, `npm run build` reports `TS6133` for unused imports and variables.

## Project layout

- [`Code/src/`](Code/src/) contains the React screens, including separate guest and staff views.
- [`Code/src-tauri/`](Code/src-tauri/) contains the Rust commands and database code. The [migration guide](Code/src-tauri/migration/README.md) lists schema commands.
- [`Diagram/`](Diagram/) contains UML diagrams and the use case workbook, including the souvenir purchase and lost-and-found workflows.
