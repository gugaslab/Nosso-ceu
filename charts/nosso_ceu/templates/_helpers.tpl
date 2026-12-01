{{- define "nosso-ceu.name" -}}
{{- default .Chart.Name .Values.nameOverride | trunc 63 | trimSuffix "-" -}}
{{- end -}}

{{- define "nosso-ceu.fullname" -}}
{{- if .Values.fullnameOverride -}}
{{- .Values.fullnameOverride | trunc 63 | trimSuffix "-" -}}
{{- else -}}
{{- $name := default .Chart.Name .Values.nameOverride -}}
{{- if contains $name .Release.Name -}}
{{- .Release.Name | trunc 63 | trimSuffix "-" -}}
{{- else -}}
{{- printf "%s-%s" .Release.Name $name | trunc 63 | trimSuffix "-" -}}
{{- end -}}
{{- end -}}
{{- end -}}

{{- define "nosso-ceu.labels" -}}
{{- $standard := dict
  "helm.sh/chart" (printf "%s-%s" .Chart.Name .Chart.Version | replace "+" "_")
  "app.kubernetes.io/name" (include "nosso-ceu.name" .)
  "app.kubernetes.io/instance" .Release.Name
  "app.kubernetes.io/version" .Chart.AppVersion
  "app.kubernetes.io/managed-by" .Release.Service
-}}
{{- toYaml (mergeOverwrite (deepCopy .Values.commonLabels) $standard) -}}
{{- end -}}

{{- define "nosso-ceu.selectorLabels" -}}
app.kubernetes.io/name: {{ include "nosso-ceu.name" . }}
app.kubernetes.io/instance: {{ .Release.Name }}
{{- end -}}

{{- define "nosso-ceu.frontendName" -}}
{{- printf "%s-frontend" (include "nosso-ceu.fullname" .) | trunc 63 | trimSuffix "-" -}}
{{- end -}}

{{- define "nosso-ceu.backendName" -}}
{{- printf "%s-backend" (include "nosso-ceu.fullname" .) | trunc 63 | trimSuffix "-" -}}
{{- end -}}

{{- define "nosso-ceu.serviceAccountName" -}}
{{- if .Values.serviceAccount.create -}}
{{- default (include "nosso-ceu.fullname" .) .Values.serviceAccount.name -}}
{{- else -}}
{{- default "default" .Values.serviceAccount.name -}}
{{- end -}}
{{- end -}}

{{- define "nosso-ceu.secretName" -}}
{{- default (include "nosso-ceu.fullname" .) .Values.secret.name -}}
{{- end -}}
