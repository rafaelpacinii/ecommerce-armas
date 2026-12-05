"""Regression checks for deterministic ecommerce-armas source delivery and VPS secret generation."""
from datetime import date
from pathlib import Path
import subprocess
import tempfile
import unittest
from unittest.mock import patch
import zipfile

from package_release import REQUIRED, build, default_destination, verify


class PackagingTests(unittest.TestCase):
    def test_deterministic_archive_excludes_secrets_keys_backups_and_build_artifacts(self):
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            files = {
                'README.md': 'source',
                'api/mvnw': '#!/bin/sh\n',
                'deploy/scripts/setup-vps.sh': '#!/bin/sh\n',
                'web/src/main.ts': 'public',
                'docs/others/cloudflare-r2.md': 'storage setup',
                'docs/modelagem/diagrama-de-classes.puml': '@startuml\n@enduml\n',
                'docs/modelagem/diagrama-de-classes.png': 'rendered png excluded from slim zip',
                'web/src/app/app.spec.ts': 'test',
                'api/src/test/java/ApiTest.java': 'test',
                'api/src/main/resources/application.properties.example': 'mock',
                'api/src/main/resources/application.properties': 'secret',
                '.env': 'POSTGRES_PASSWORD=secret',
                '.secrets/jwt_private_key.pem': 'PRIVATE KEY',
                'backups/ecommerce_armas_20261205.sql.gz': 'backup',
                'web/node_modules/package/index.js': 'dependency',
                'api/target/application.jar': 'binary',
                'web/dist/main.js': 'build',
            }
            for name, content in files.items():
                path = root / name
                path.parent.mkdir(parents=True, exist_ok=True)
                path.write_text(content)
            (root / 'web/leak.txt').symlink_to(root / '.env')
            required = {'README.md', 'api/mvnw', 'deploy/scripts/setup-vps.sh', 'web/src/main.ts'}
            first = build(root, root / 'dist/first.zip', required)
            second = build(root, root / 'dist/second.zip', required)
            self.assertEqual(first['sha256'], second['sha256'])
            with zipfile.ZipFile(first['archive']) as archive:
                self.assertEqual(
                    set(archive.namelist()),
                    required | {
                        'docs/others/cloudflare-r2.md',
                        'docs/modelagem/diagrama-de-classes.puml',
                        'api/src/main/resources/application.properties.example',
                    },
                )
                self.assertEqual(archive.getinfo('api/mvnw').external_attr >> 16, 0o100755)
                self.assertEqual(archive.getinfo('deploy/scripts/setup-vps.sh').external_attr >> 16, 0o100755)

    def test_default_requirements_include_vps_scripts_migrations_and_ai_governance(self):
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            for name in REQUIRED:
                path = root / name
                path.parent.mkdir(parents=True, exist_ok=True)
                path.write_text('public source fixture')
            undated = root / 'dist/ecommerce_armas_submission.zip'
            undated.parent.mkdir(parents=True, exist_ok=True)
            undated.write_text('legacy undated zip')
            older_dated = root / 'dist/ecommerce_armas_submission_2026-11-21.zip'
            older_dated.write_text('previous dated zip')
            expected_default = default_destination(root, date(2026, 12, 5))
            self.assertEqual(expected_default.name, 'ecommerce_armas_submission_2026-12-05.zip')
            report = build(root, expected_default)
            self.assertEqual(report['integrity_and_exclusions'], 'passed')
            self.assertFalse(undated.exists())
            self.assertTrue(older_dated.exists())
            self.assertTrue(expected_default.exists())
            with zipfile.ZipFile(report['archive']) as archive:
                self.assertIn('deploy/scripts/setup-vps.sh', archive.namelist())
                self.assertIn('deploy/scripts/backup-db.sh', archive.namelist())
                self.assertIn('docker-compose.yml', archive.namelist())
                self.assertIn('web/public/config.json', archive.namelist())
                self.assertIn('web/src/app/models/api.models.ts', archive.namelist())
                self.assertIn('AGENTS.md', archive.namelist())
                self.assertIn('CLAUDE.md', archive.namelist())
                self.assertIn('.agents/project.toml', archive.namelist())
                self.assertIn('.codex/config.toml', archive.namelist())
                self.assertNotIn('scripts/package_release.py', archive.namelist())

    def test_over_limit_candidate_preserves_previous_archive(self):
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            (root / 'README.md').write_text('runnable package fixture')
            destination = root / 'dist/source.zip'
            required = {'README.md'}
            build(root, destination, required)
            previous = destination.read_bytes()
            with patch('package_release.MAX_ZIP_BYTES', 1):
                with self.assertRaisesRegex(ValueError, 'upload limit'):
                    build(root, destination, required)
            self.assertEqual(destination.read_bytes(), previous)

    def test_rejects_incomplete_or_unsafe_archives_and_module_output(self):
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            with self.assertRaises(ValueError):
                build(root, root / 'dist/source.zip')
            with self.assertRaises(ValueError):
                build(root, root / 'api/source.zip', set())
            with self.assertRaises(ValueError):
                build(root, root / 'README.md', set())
            archive = root / 'unsafe.zip'
            with zipfile.ZipFile(archive, 'w') as package:
                package.writestr('../README.md', 'escape')
            with self.assertRaises(ValueError):
                verify(archive, set())


class VpsSetupScriptTests(unittest.TestCase):
    def test_setup_vps_is_idempotent_and_generates_0600_env_plus_rsa_keys(self):
        repo_root = Path(__file__).resolve().parents[1]
        setup_script = repo_root / 'deploy/scripts/setup-vps.sh'
        env_example = repo_root / '.env.example'
        with tempfile.TemporaryDirectory() as temporary:
            sandbox = Path(temporary)
            (sandbox / 'deploy/scripts').mkdir(parents=True)
            target_script = sandbox / 'deploy/scripts/setup-vps.sh'
            target_script.write_bytes(setup_script.read_bytes())
            (sandbox / '.env.example').write_bytes(env_example.read_bytes())

            first = subprocess.run(['sh', str(target_script)], cwd=sandbox, capture_output=True, text=True, check=True)
            self.assertIn('Ready', first.stdout)
            env_file = sandbox / '.env'
            priv_key = sandbox / '.secrets/jwt_private_key.pem'
            pub_key = sandbox / '.secrets/jwt_public_key.pem'
            self.assertTrue(env_file.is_file())
            self.assertTrue(priv_key.is_file())
            self.assertTrue(pub_key.is_file())
            self.assertEqual(env_file.stat().st_mode & 0o777, 0o600)

            env_bytes = env_file.read_bytes()
            priv_bytes = priv_key.read_bytes()
            subprocess.run(['sh', str(target_script)], cwd=sandbox, capture_output=True, text=True, check=True)
            self.assertEqual(env_file.read_bytes(), env_bytes)
            self.assertEqual(priv_key.read_bytes(), priv_bytes)


if __name__ == '__main__':
    unittest.main()
