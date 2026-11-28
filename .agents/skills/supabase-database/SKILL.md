---
name: supabase-database
description: Design or change this project's Supabase schema, migrations, Auth linkage, constraints, and Row Level Security.
---

# Supabase database

Read `docs/DATABASE_SCHEMA.md`, `docs/SYSTEM_WORKFLOW.md`, and pending decisions. Keep the proposal's six application tables and Supabase Auth identity separate. Implement foreign keys, valid states, unique physical copies, atomic transaction changes, and protected historical loans/returns. Resolve the reservation target with the library before implementing its dependent constraints.

Enable and test Row Level Security before client access. A student cannot edit their role or another student's records. Test anonymous and every role for each operation, plus concurrent copy claims and duplicate active loans. Use synthetic data; record migration and test evidence.
