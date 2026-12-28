# Compresses the narration recordings for the 3D journey, using the AAC encoder
# built into Windows. Reads one WAV per stop from narration/ (kept out of git)
# and writes public/narration/*.m4a. Which stop plays which file is decided in
# src/data/narration.js. Run from the repo root:
#   powershell -ExecutionPolicy Bypass -File scripts/build-narration.ps1
param([string]$Source = 'narration/audio/without-title', [string]$Out = 'public/narration')
$ErrorActionPreference = 'Stop'

Add-Type -AssemblyName System.Runtime.WindowsRuntime
[void][Windows.Storage.StorageFile, Windows.Storage, ContentType = WindowsRuntime]
[void][Windows.Media.Transcoding.MediaTranscoder, Windows.Media.Transcoding, ContentType = WindowsRuntime]
[void][Windows.Media.MediaProperties.MediaEncodingProfile, Windows.Media.MediaProperties, ContentType = WindowsRuntime]

$methods = [System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 }
$forResult = $methods | Where-Object { $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' } | Select-Object -First 1
$forProgress = $methods | Where-Object { $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncActionWithProgress`1' } | Select-Object -First 1
function Wait-Result($operation, [type]$type) { $forResult.MakeGenericMethod($type).Invoke($null, @($operation)).GetAwaiter().GetResult() }

New-Item -ItemType Directory -Force $Out | Out-Null
$folder = Wait-Result ([Windows.Storage.StorageFolder]::GetFolderFromPathAsync((Resolve-Path $Out).Path)) ([Windows.Storage.StorageFolder])

foreach ($wav in Get-ChildItem $Source -Filter *.wav | Sort-Object Name) {
  $profile96 = [Windows.Media.MediaProperties.MediaEncodingProfile]::CreateM4a('Low')
  $profile96.Audio = [Windows.Media.MediaProperties.AudioEncodingProperties]::CreateAac(44100, 1, 96000)
  $from = Wait-Result ([Windows.Storage.StorageFile]::GetFileFromPathAsync($wav.FullName)) ([Windows.Storage.StorageFile])
  $to = Wait-Result ($folder.CreateFileAsync("$($wav.BaseName).m4a", 'ReplaceExisting')) ([Windows.Storage.StorageFile])
  $job = Wait-Result ((New-Object Windows.Media.Transcoding.MediaTranscoder).PrepareFileTranscodeAsync($from, $to, $profile96)) ([Windows.Media.Transcoding.PrepareTranscodeResult])
  if (-not $job.CanTranscode) { throw "$($wav.Name): $($job.FailureReason)" }
  $forProgress.MakeGenericMethod([double]).Invoke($null, @($job.TranscodeAsync())).GetAwaiter().GetResult() | Out-Null
  '{0}  {1:N0} kB' -f $wav.BaseName, ((Get-Item (Join-Path $Out "$($wav.BaseName).m4a")).Length / 1kB)
}
