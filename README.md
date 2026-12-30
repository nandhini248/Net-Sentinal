NetSentinel – ARP Spoofing & MITM Detection System

Project Overview

NetSentinel is an educational cybersecurity application designed to demonstrate ARP spoofing attacks and detect suspicious IP-to-MAC address mapping changes.

It provides an interactive dashboard to understand how ARP spoofing can lead to Man-in-the-Middle (MITM) attacks and how network monitoring can help identify suspicious activity.

Problem Statement

ARP spoofing is a network attack in which an attacker sends false ARP information to associate an incorrect MAC address with an IP address. This can allow attackers to intercept or manipulate network communication.

Traditional network users may not easily notice these suspicious changes.

Proposed Solution

NetSentinel monitors IP-to-MAC address mappings and identifies unexpected changes. It generates security alerts to help users recognise potential ARP spoofing activity.

Key Features

- Security Dashboard: Displays network monitoring statistics and security status.
- ARP Spoofing Simulation: Demonstrates normal and suspicious ARP mapping scenarios.
- ARP Detection: Compares baseline mappings with simulated incoming ARP events.
- Security Alerts: Displays suspicious IP and MAC address changes.
- Network Visualisation: Shows the victim, router and attacker simulation node.
- Prevention Guidelines: Provides information about Dynamic ARP Inspection, static ARP entries and network monitoring.

Technologies Used

- React
- TypeScript
- Tailwind CSS
- Python and Scapy (planned for real packet monitoring integration)

How It Works

1. Establishes a baseline IP-to-MAC address mapping.
2. Simulates an unexpected MAC address change.
3. Compares the new mapping with the original mapping.
4. Identifies suspicious changes.
5. Generates a security alert.
6. Displays the result on the dashboard.

System Architecture

User Interface → ARP Simulation → Mapping Comparison → Detection Logic → Security Alert Dashboard

Project Status

The interactive frontend dashboard and ARP spoofing simulation are developed.

Real-time network packet monitoring using Python and Scapy is a planned integration.

Future Enhancements

- Real-time ARP packet monitoring.
- Python and Scapy backend integration.
- Live network device monitoring.
- Advanced suspicious activity detection.
- Security report generation.

Disclaimer

This project is developed for educational and cybersecurity awareness purposes. The current application uses simulated ARP events and does not perform actual ARP poisoning or intercept network traffic.

Any future packet-level testing will be conducted only in authorised, isolated lab environments.

Developer

Developed as part of a Cybersecurity Internship Project.
