/**
 * Exa Search extension
 *
 * Adds an LLM-callable exa_search tool backed by POST https://api.exa.ai/search.
 */

import { mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { StringEnum, Type, type Static } from "@earendil-works/pi-ai";
import {
	DEFAULT_MAX_BYTES,
	DEFAULT_MAX_LINES,
	defineTool,
	formatSize,
	truncateHead,
	type ExtensionAPI,
	type TruncationResult,
	withFileMutationQueue,
} from "@earendil-works/pi-coding-agent";
import { Text } from "@earendil-works/pi-tui";

const EXA_SEARCH_ENDPOINT = "https://api.exa.ai/search";

const SEARCH_TYPES = ["auto", "fast", "instant", "deep-lite", "deep", "deep-reasoning"] as const;
const CATEGORIES = ["company", "people", "research paper", "news", "personal site", "financial report"] as const;
const CONTENT_MODES = ["highlights", "text", "summary", "none"] as const;
const OUTPUT_SCHEMA_TYPES = ["text", "object"] as const;
const OUTPUT_FIELD_TYPES = ["string", "number", "integer", "boolean", "array", "object"] as const;
const OUTPUT_ARRAY_ITEM_TYPES = ["string", "number", "integer", "boolean", "object"] as const;

const OutputSchemaField = Type.Object({
	name: Type.String({ description: "Field name for synthesized structured output." }),
	type: StringEnum(OUTPUT_FIELD_TYPES, {
		description: "JSON Schema type for this synthesized output field. Use array with itemsType for lists.",
	}),
	description: Type.Optional(Type.String({ description: "What this field should contain." })),
	itemsType: Type.Optional(
		StringEnum(OUTPUT_ARRAY_ITEM_TYPES, {
			description: "Item type when type is array. Defaults to string.",
		}),
	),
	required: Type.Optional(Type.Boolean({ description: "Whether this field should be required in the synthesized object." })),
});

const ExaSearchParams = Type.Object({
	query: Type.String({
		description: "Natural-language web search query. Exa works well with long, semantic, research-style queries.",
	}),
	type: Type.Optional(
		StringEnum(SEARCH_TYPES, {
			description:
				'Search depth/type. Defaults to "auto". Use "fast" or "instant" when latency matters; "deep-lite" for lighter synthesis; "deep" for multi-step research; "deep-reasoning" for maximum reasoning on difficult research tasks.',
			default: "auto",
		}),
	),
	numResults: Type.Optional(
		Type.Integer({
			description: "Number of results to return, 1-100. Defaults to 10.",
			minimum: 1,
			maximum: 100,
			default: 10,
		}),
	),
	contents: Type.Optional(
		StringEnum(CONTENT_MODES, {
			description:
				'Content to request for each result. Defaults to "highlights" for concise relevant excerpts. Use "text" for deeper page context, "summary" for compact summaries, or "none" for URLs/metadata only.',
			default: "highlights",
		}),
	),
	maxCharacters: Type.Optional(
		Type.Integer({
			description: "Maximum characters per result when contents is text. Defaults to 12000.",
			minimum: 1000,
			maximum: 50000,
		}),
	),
	livecrawl: Type.Optional(
		Type.Boolean({
			description: "Force fresh live-crawled content with contents.maxAgeHours = 0. Increases latency.",
		}),
	),
	category: Type.Optional(
		StringEnum(CATEGORIES, {
			description:
				"Optional Exa category filter. Note: company/people categories do not support date filters or excludeDomains.",
		}),
	),
	includeDomains: Type.Optional(
		Type.Array(Type.String(), {
			description: "Only return results from these domains, e.g. [\"docs.exa.ai\"].",
		}),
	),
	excludeDomains: Type.Optional(
		Type.Array(Type.String(), {
			description: "Exclude results from these domains.",
		}),
	),
	startPublishedDate: Type.Optional(
		Type.String({ description: "ISO 8601 lower bound for publication date, e.g. 2026-01-01T00:00:00Z." }),
	),
	endPublishedDate: Type.Optional(
		Type.String({ description: "ISO 8601 upper bound for publication date, e.g. 2026-12-31T23:59:59Z." }),
	),
	userLocation: Type.Optional(Type.String({ description: "Two-letter ISO country code for location-aware results, e.g. US." })),
	moderation: Type.Optional(Type.Boolean({ description: "Ask Exa to filter unsafe content from results." })),
	additionalQueries: Type.Optional(
		Type.Array(Type.String(), {
			description: "Extra query variations for deep-search variants. Useful for complex research coverage.",
		}),
	),
	systemPrompt: Type.Optional(
		Type.String({
			description:
				'Instructions guiding synthesized output and deep-search planning, e.g. "Prefer official sources and recent documentation."',
		}),
	),
	outputSchema: Type.Optional(
		Type.Object(
			{
				type: StringEnum(OUTPUT_SCHEMA_TYPES, {
					description:
						'Ask Exa to synthesize output. Use "text" for a synthesized prose answer or "object" with properties for structured JSON.',
				}),
				description: Type.Optional(Type.String({ description: "Instruction/description for the synthesized output." })),
				fields: Type.Optional(
					Type.Array(OutputSchemaField, {
						description:
							"Fields for synthesized structured output when type is object. Exa supports up to 10 total properties and shallow schemas.",
						maxItems: 10,
					}),
				),
				required: Type.Optional(Type.Array(Type.String(), { description: "Required property names. If omitted, fields marked required are used." })),
			},
			{
				description:
					"Optional Exa outputSchema for synthesized output. Pair with deep/deep-reasoning for hardest structured research tasks.",
			},
		),
	),
});

type ExaSearchParams = Static<typeof ExaSearchParams>;
type ContentMode = (typeof CONTENT_MODES)[number];

interface ExaResult {
	title?: string;
	url?: string;
	publishedDate?: string | null;
	author?: string | null;
	highlights?: string[];
	summary?: string;
	text?: string;
}

interface ExaResponse {
	requestId?: string;
	searchType?: string;
	results?: ExaResult[];
	output?: {
		content?: unknown;
		grounding?: unknown;
	};
	costDollars?: unknown;
}

interface ExaSearchDetails {
	request: Record<string, unknown>;
	requestId?: string;
	searchType?: string;
	resultCount: number;
	resultTitles: Array<{ title?: string; url?: string }>;
	hasOutput: boolean;
	costDollars?: unknown;
	truncation?: TruncationResult;
	fullOutputPath?: string;
}

function getApiKey(): string {
	const apiKey = process.env.EXA_API_KEY?.trim();
	if (!apiKey) {
		throw new Error("EXA_API_KEY is not set in the environment. Supply your own key before starting pi; never store it in this repository.");
	}
	return apiKey;
}

function removeEmptyStrings(values: string[] | undefined): string[] | undefined {
	const cleaned = values?.map((value) => value.trim()).filter(Boolean);
	return cleaned && cleaned.length > 0 ? cleaned : undefined;
}

function buildContents(params: ExaSearchParams): Record<string, unknown> | undefined {
	const mode: ContentMode = params.contents ?? "highlights";
	if (mode === "none") return undefined;

	const contents: Record<string, unknown> = {};
	if (mode === "highlights") {
		contents.highlights = true;
	} else if (mode === "text") {
		contents.text = { maxCharacters: params.maxCharacters ?? 12000 };
	} else if (mode === "summary") {
		contents.summary = true;
	}

	if (params.livecrawl) contents.maxAgeHours = 0;
	return contents;
}

function buildOutputSchema(params: ExaSearchParams): Record<string, unknown> | undefined {
	const schema = params.outputSchema;
	if (!schema) return undefined;

	if (schema.type === "text") {
		return {
			type: "text",
			description: schema.description ?? "Synthesize a concise answer grounded in the search results.",
		};
	}

	const fields = schema.fields ?? [];
	if (fields.length === 0) {
		throw new Error('outputSchema.fields is required when outputSchema.type is "object".');
	}
	if (fields.length > 10) {
		throw new Error("Exa outputSchema supports at most 10 total properties.");
	}

	const properties: Record<string, Record<string, unknown>> = {};
	for (const property of fields) {
		const name = property.name.trim();
		if (!name) throw new Error("outputSchema.fields contains an empty field name.");
		if (properties[name]) throw new Error(`outputSchema.fields contains duplicate field: ${name}`);

		const field: Record<string, unknown> = { type: property.type };
		if (property.description) field.description = property.description;
		if (property.type === "array") {
			field.items = { type: property.itemsType ?? "string" };
		}
		properties[name] = field;
	}

	const required = schema.required ?? fields.filter((property) => property.required).map((property) => property.name.trim());
	for (const requiredName of required) {
		if (!properties[requiredName]) {
			throw new Error(`outputSchema.required includes unknown property: ${requiredName}`);
		}
	}

	return {
		type: "object",
		...(schema.description ? { description: schema.description } : {}),
		properties,
		...(required.length > 0 ? { required } : {}),
	};
}

function buildRequest(params: ExaSearchParams): Record<string, unknown> {
	const request: Record<string, unknown> = {
		query: params.query,
		type: params.type ?? "auto",
		numResults: params.numResults ?? 10,
	};

	const contents = buildContents(params);
	if (contents) request.contents = contents;

	const includeDomains = removeEmptyStrings(params.includeDomains);
	if (includeDomains) request.includeDomains = includeDomains;

	const excludeDomains = removeEmptyStrings(params.excludeDomains);
	if (excludeDomains) request.excludeDomains = excludeDomains;

	if (params.category) request.category = params.category;
	if (params.startPublishedDate) request.startPublishedDate = params.startPublishedDate;
	if (params.endPublishedDate) request.endPublishedDate = params.endPublishedDate;
	if (params.userLocation) request.userLocation = params.userLocation;
	if (params.moderation !== undefined) request.moderation = params.moderation;
	if (params.additionalQueries && params.additionalQueries.length > 0) request.additionalQueries = params.additionalQueries;
	if (params.systemPrompt) request.systemPrompt = params.systemPrompt;

	const outputSchema = buildOutputSchema(params);
	if (outputSchema) request.outputSchema = outputSchema;

	return request;
}

function stringifyValue(value: unknown): string {
	if (value === undefined || value === null) return "";
	if (typeof value === "string") return value;
	return JSON.stringify(value, null, 2);
}

function compactLine(value: string, maxLength = 180): string {
	const compact = value.replace(/\s+/g, " ").trim();
	return compact.length > maxLength ? `${compact.slice(0, maxLength - 1)}…` : compact;
}

function formatExaResponse(response: ExaResponse): string {
	const lines: string[] = [];
	lines.push(`# Exa search results`);
	if (response.requestId) lines.push(`Request ID: ${response.requestId}`);
	if (response.searchType) lines.push(`Search type: ${response.searchType}`);
	if (response.costDollars !== undefined) lines.push(`Cost: ${stringifyValue(response.costDollars)}`);

	if (response.output?.content !== undefined) {
		lines.push("", "## Synthesized output", stringifyValue(response.output.content));
		if (response.output.grounding !== undefined) {
			lines.push("", "### Output grounding", stringifyValue(response.output.grounding));
		}
	}

	const results = response.results ?? [];
	lines.push("", `## Results (${results.length})`);
	for (const [index, result] of results.entries()) {
		lines.push("", `### ${index + 1}. ${result.title ?? "Untitled"}`);
		if (result.url) lines.push(`URL: ${result.url}`);
		if (result.publishedDate) lines.push(`Published: ${result.publishedDate}`);
		if (result.author) lines.push(`Author: ${result.author}`);
		if (result.summary) lines.push("", "Summary:", result.summary);
		if (result.highlights && result.highlights.length > 0) {
			lines.push("", "Highlights:");
			for (const highlight of result.highlights) lines.push(`- ${highlight}`);
		}
		if (result.text) lines.push("", "Text:", result.text);
	}

	return lines.join("\n");
}

async function maybeTruncateOutput(output: string): Promise<{ text: string; truncation?: TruncationResult; fullOutputPath?: string }> {
	const truncation = truncateHead(output, {
		maxLines: DEFAULT_MAX_LINES,
		maxBytes: DEFAULT_MAX_BYTES,
	});

	if (!truncation.truncated) return { text: output };

	const tempDir = await mkdtemp(join(tmpdir(), "pi-exa-search-"));
	const fullOutputPath = join(tempDir, "output.md");
	await withFileMutationQueue(fullOutputPath, async () => {
		await writeFile(fullOutputPath, output, "utf8");
	});

	const omittedLines = truncation.totalLines - truncation.outputLines;
	const omittedBytes = truncation.totalBytes - truncation.outputBytes;
	const text = `${truncation.content}\n\n[Output truncated: showing ${truncation.outputLines} of ${truncation.totalLines} lines (${formatSize(
		truncation.outputBytes,
	)} of ${formatSize(truncation.totalBytes)}). ${omittedLines} lines (${formatSize(
		omittedBytes,
	)}) omitted. Full output saved to: ${fullOutputPath}]`;

	return { text, truncation, fullOutputPath };
}

async function parseJsonResponse(response: Response): Promise<unknown> {
	const text = await response.text();
	try {
		return JSON.parse(text);
	} catch {
		return text;
	}
}

const exaSearchTool = defineTool({
	name: "exa_search",
	label: "Exa Search",
	description:
		"Search the web using Exa's Search API. Search type defaults to auto. Depths: auto balances speed/quality; fast and instant optimize latency; deep-lite gives lighter synthesized research; deep performs multi-step research; deep-reasoning uses maximum reasoning for difficult research. Supports optional Exa outputSchema for synthesized text or structured JSON. Tool output is truncated to 2000 lines or 50KB when necessary.",
	promptSnippet:
		"Search the web with Exa (auto, fast, instant, deep-lite, deep, deep-reasoning) and optional structured synthesis",
	promptGuidelines: [
		"Use exa_search for current web facts, deep research, complex source discovery, semantic web searches, and multi-source investigation.",
		'For exa_search, leave type as "auto" by default; use "fast"/"instant" only for latency-sensitive lookups and "deep"/"deep-reasoning" for complex multi-step research.',
		"For exa_search, prefer contents=highlights for efficient agent workflows; use contents=text with maxCharacters only when full page context is needed.",
		"When using exa_search, cite the result URLs in the final answer and distinguish Exa synthesized output from your own conclusions.",
	],
	parameters: ExaSearchParams,

	async execute(_toolCallId, params, signal, onUpdate) {
		onUpdate?.({ content: [{ type: "text", text: `Searching Exa for: ${params.query}` }] });

		const request = buildRequest(params);
		const response = await fetch(EXA_SEARCH_ENDPOINT, {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
				"x-api-key": getApiKey(),
			},
			body: JSON.stringify(request),
			signal,
		});

		const body = await parseJsonResponse(response);
		if (!response.ok) {
			const errorText = typeof body === "string" ? body : JSON.stringify(body, null, 2);
			throw new Error(`Exa API error ${response.status} ${response.statusText}: ${errorText}`);
		}

		const exaResponse = body as ExaResponse;
		const formatted = formatExaResponse(exaResponse);
		const truncated = await maybeTruncateOutput(formatted);
		const results = exaResponse.results ?? [];

		const details: ExaSearchDetails = {
			request,
			requestId: exaResponse.requestId,
			searchType: exaResponse.searchType,
			resultCount: results.length,
			resultTitles: results.map((result) => ({ title: result.title, url: result.url })),
			hasOutput: exaResponse.output?.content !== undefined,
			costDollars: exaResponse.costDollars,
			truncation: truncated.truncation,
			fullOutputPath: truncated.fullOutputPath,
		};

		return {
			content: [{ type: "text" as const, text: truncated.text }],
			details,
		};
	},

	renderCall(args, theme) {
		const query = typeof args.query === "string" ? compactLine(args.query, 72) : "";
		const type = typeof args.type === "string" ? args.type : "auto";
		let text = theme.fg("toolTitle", theme.bold("exa_search "));
		text += theme.fg("accent", `\"${query}\"`);
		text += theme.fg("muted", ` (${type})`);
		return new Text(text, 0, 0);
	},

	renderResult(result, { expanded, isPartial }, theme) {
		if (isPartial) return new Text(theme.fg("warning", "Searching Exa..."), 0, 0);

		const details = result.details as ExaSearchDetails | undefined;
		if (!details) {
			const content = result.content[0];
			return new Text(content?.type === "text" ? content.text : "", 0, 0);
		}

		let text = theme.fg("success", `${details.resultCount} result${details.resultCount === 1 ? "" : "s"}`);
		if (details.searchType) text += theme.fg("muted", ` via ${details.searchType}`);
		if (details.hasOutput) text += theme.fg("accent", " + synthesized output");
		if (details.truncation?.truncated) text += theme.fg("warning", " (truncated)");

		if (expanded) {
			for (const [index, resultInfo] of details.resultTitles.entries()) {
				text += `\n${theme.fg("muted", `${index + 1}. ${resultInfo.title ?? "Untitled"}`)}`;
				if (resultInfo.url) text += `\n${theme.fg("dim", `   ${resultInfo.url}`)}`;
			}
			if (details.fullOutputPath) text += `\n${theme.fg("dim", `Full output: ${details.fullOutputPath}`)}`;
		}

		return new Text(text, 0, 0);
	},
});

export default function exaSearchExtension(pi: ExtensionAPI) {
	pi.registerTool(exaSearchTool);
}
