---
title: ChinookAir
summary: A desktop flight reservation system for a small airline, with customer, flight agent and administrator roles. Built in Java with Swing and SQLite, in three layers that a test keeps apart.
order: 6
type: Desktop
period: Oct 2026 to now
context: ENSF 614 term project, University of Calgary
team: Team project
role: Repository setup, CI and coding standards, and the project plan and backlog
stack: [Java, Swing, SQLite, Maven]
highlight: 1,135 automated tests
repo: https://github.com/satyambhanot/ChinookAir
---

## The problem

The ENSF 614 term project asked for a flight reservation system that is designed before it is built. A customer looks for a flight, reserves a seat and pays; a flight agent does the same for customers and keeps their profiles; an administrator maintains the flights, routes, aircraft and schedules everyone else works with. It runs on one computer with a local SQLite database, and payment is simulated, so no card is ever charged.

## What we built

- **Three roles, each with its own screens.** Customers search by origin, destination, date and airline, choose an economy or business seat, pay, get a confirmation and cancel or review their reservations. Agents create and edit customer profiles and book and change reservations for them. Administrators add, update and remove flights, routes and aircraft, and change departure times.
- **Three layers.** Swing screens in a presentation package, one controller per use case in a business package, and a data layer of SQLite and its access classes. A screen calls a controller, and a controller reaches the database only through an interface.
- **Business rules in code.** Business class (rows 1 and 2) costs 1.5 times the economy fare, a card ending in 0000 is declined, a debit payment over 5000.00 is declined, and only the last four digits of a card are stored. The first start in a calendar month shows one random promotion, once.
- **Seven design patterns.** DAO, Singleton, Strategy, State, Factory, Observer and Unit of Work, the last keeping a payment and its reservation, or a flight and its seats, in one database transaction.

## My part

I set up the repository, the CI and the coding standards, and wrote the project plan and backlog. The design document lists four group members.

![The Find flights screen: a search by origin, destination, date and airline above a strip of the next days with their lowest fares, and one result, flight AC101 from Calgary to Vancouver at 7:00 AM for 184.00 dollars.](../images/chinookair/find-flights.png)

## Decisions that mattered

1. **Enforce the layers with a test.** The rule that nothing in the presentation package touches the database is checked by an ArchUnit test (`ArchitectureTest`), which fails the build if it is broken.
2. **Keep the controllers free of Swing.** Because they reach data only through interfaces, a client-server version could keep the controllers and the data layer and replace only the screens. Changing the database would touch only the data package.
3. **Embed the database.** SQLite needs no server or installation, so the whole system runs from one jar file. The first start creates the database in the user's home folder and fills it with demo airports, airlines, aircraft, 60 days of flights, promotions and accounts.
4. **Keep the model small.** A reservation has exactly one passenger, the customer who owns it. That is enough for every use case and keeps the model simple.

## Results

There are 1,135 tests. Without a display, the 25 that open windows skip themselves and the rest still run. `mvn clean verify` checks the code style with Checkstyle at 120 columns, compiles, runs the tests and writes a JaCoCo coverage report, and `java -jar ChinookAir.jar --selftest` checks that the built jar works without opening a window. Passwords are hashed with PBKDF2. The hand-in is the jar with its source and a design document with the use cases, scenarios, sequence, state, class and package diagrams.

![The Choose a seat screen for flight AC101 from YYC to YVR: a seat map with business rows 1 and 2, economy rows from 3, taken seats marked, and a summary of the chosen seat 5C at 184.00 dollars.](../images/chinookair/choose-seat.png)

## Limits

It is a single-user desktop program, not a web or client-server system, and we did not try to make it one. It was run by hand on macOS; the automated build and tests also run on Linux, but it has not been tried on Windows. The demo flights are made once, relative to the first start, so after 60 days a new database is needed to get new ones.
