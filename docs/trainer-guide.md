# Trainer Guide

This project is often demonstrated in academic settings to teach students about Differential Privacy and Enterprise Architecture. The **Trainer Mode** is designed specifically to ensure flawless presentations.

## Principles of Trainer Mode
- **Zero Configuration**: The platform uses Mock Providers by default. You do not need Stripe, OpenAI, or Mailgun API keys to present the platform.
- **Data Safety**: Trainer Mode injects scenarios into the `EventBus`. It never alters core business logic, guaranteeing the platform remains stable throughout the demonstration.

## Key Scenarios
Located in `Enterprise Operations -> Trainer Mode`.

1. **Exhaust Privacy Budget**: Immediately drains the global $\epsilon$ limit to zero.
   - *Teaching point*: Demonstrate how the Privacy Engine throws hard errors and writes to the Audit log when the mathematical privacy guarantee can no longer be upheld.
2. **Trigger MLAC Denials**: Fires raw 'Permission Denied' events.
   - *Teaching point*: Show how the Audit Center correlates these events and assigns High-Risk scores to flag potential insider threats.
3. **Pandemic Surge**: Broadcasts an event that simulates massive equipment rental.
   - *Teaching point*: Demonstrate the responsiveness of the Healthcare Domain data grids under stress.
