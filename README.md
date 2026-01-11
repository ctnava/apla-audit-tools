# APLA Audit Tools

## Overview

APLA Audit Tools is a collection of browser-based data processing utilities designed for internal audit and compliance workflows in healthcare environments.

The core challenge addressed by this project is **building automation tools without violating HIPAA or workplace technology use policies**, specifically in environments where employees are **not permitted to install software**.

The solution is to use the **company-approved web browser as the execution environment**.

This project runs entirely in the browser using standard, approved web technologies.

## Design Philosophy

### No Software Installation

- No executable installers
- No browser extensions
- No system-level dependencies

The application is delivered as static web code and executed by an already approved browser.

This is **code execution**, not software installation.

### Offline-First Execution

- The application can be executed fully offline
No network calls are required after initial load
- No external APIs are contacted
- No telemetry, analytics, or logging endpoints exist

Once loaded, the browser processes all data locally.

### Data Handling and HIPAA Considerations

- All uploaded files are processed in-memory within the browser
- Data is never transmitted off the local machine
- No data is written to remote storage
- No background network requests are made

The application does **not** exfiltrate, sync, or back up data.

This architecture minimizes the risk of unauthorized disclosure of PHI.

### Security Transparency

All source code is public and auditable.

This repository is intentionally open to allow:

- Internal IT review
- Compliance verification
- Cybersecurity analysis
- Independent code inspection

There is no obfuscation and no proprietary runtime behavior.

## Technical Summary

React-based single-page application

- Uses the browser File API for local file access
- XLSX parsing and generation handled client-side
- No backend services
- No database
- No authentication layer
- No persistent storage unless explicitly initiated by the user via file export

## Intended Use

These tools are intended for:

- Audit preparation
- Data normalization
- Spreadsheet review
- Compliance support workflows

They are **not** intended to replace enterprise systems or act as a system of record.

## Limitations

- Browser memory limits apply for very large files
- Performance depends on the local machine and browser
- No multi-user or collaborative features by design

These limitations are intentional tradeoffs to maintain compliance and security boundaries.

## Disclaimer

This project does not provide legal or compliance guarantees.

Use is subject to your organization’s policies, procedures, and approval processes.

Always verify alignment with internal compliance and IT governance requirements before operational use.
