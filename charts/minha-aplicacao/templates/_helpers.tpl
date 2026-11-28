{{- define "minha-aplicacao.name" -}}
{{- default .Chart.Name .Values.nameOverride | trunc 63 | trimSuffix "-" -}}
{{- end -}}

{{- define "minha-aplicacao.fullname" -}}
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

{{- define "minha-aplicacao.labels" -}}
{{- $standard := dict
  "helm.sh/chart" (printf "%s-%s" .Chart.Name .Chart.Version | replace "+" "_")
  "app.kubernetes.io/name" (include "minha-aplicacao.name" .)
  "app.kubernetes.io/instance" .Release.Name
  "app.kubernetes.io/version" .Chart.AppVersion
  "app.kubernetes.io/managed-by" .Release.Service
-}}
{{- toYaml (mergeOverwrite (deepCopy .Values.commonLabels) $standard) -}}
{{- end -}}

{{- define "minha-aplicacao.selectorLabels" -}}
app.kubernetes.io/name: {{ include "minha-aplicacao.name" . }}
app.kubernetes.io/instance: {{ .Release.Name }}
{{- end -}}

{{- define "minha-aplicacao.frontendName" -}}
{{- printf "%s-frontend" (include "minha-aplicacao.fullname" .) | trunc 63 | trimSuffix "-" -}}
{{- end -}}

{{- define "minha-aplicacao.backendName" -}}
{{- printf "%s-backend" (include "minha-aplicacao.fullname" .) | trunc 63 | trimSuffix "-" -}}
{{- end -}}

{{- define "minha-aplicacao.serviceAccountName" -}}
{{- if .Values.serviceAccount.create -}}
{{- default (include "minha-aplicacao.fullname" .) .Values.serviceAccount.name -}}
{{- else -}}
{{- default "default" .Values.serviceAccount.name -}}
{{- end -}}
{{- end -}}

{{- define "minha-aplicacao.secretName" -}}
{{- default (include "minha-aplicacao.fullname" .) .Values.secret.name -}}
{{- end -}}
