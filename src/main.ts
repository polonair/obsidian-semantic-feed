import { ItemView, Plugin, WorkspaceLeaf } from "obsidian";

export const SEMANTIC_FEED_VIEW = "semantic-feed-view";

class SemanticFeedView extends ItemView {
	constructor(leaf: WorkspaceLeaf) {
		super(leaf);
	}

	getViewType(): string {
		return SEMANTIC_FEED_VIEW;
	}

	getDisplayText(): string {
		return "Semantic Feed";
	}

	async onOpen(): Promise<void> {
		const { contentEl } = this;
		contentEl.empty();
		contentEl.addClass("semantic-feed-view");

		const headerEl = contentEl.createDiv({ cls: "semantic-feed-header" });
		headerEl.createEl("h2", { text: "Semantic Feed" });
		headerEl.createEl("button", {
			text: "Random",
			cls: "semantic-feed-random-button",
		});

		const feedEl = contentEl.createDiv({ cls: "semantic-feed-list" });
		["Card 1", "Card 2", "Card 3"].forEach((label) => {
			feedEl.createDiv({
				text: label,
				cls: "semantic-feed-card",
			});
		});
	}

	async onClose(): Promise<void> {
		this.contentEl.empty();
	}
}

export default class SemanticFeedPlugin extends Plugin {
	async onload(): Promise<void> {
		this.registerView(SEMANTIC_FEED_VIEW, (leaf) => new SemanticFeedView(leaf));

		this.addRibbonIcon("dice", "Open Semantic Feed", () => {
			void this.activateView();
		});

		this.addCommand({
			id: "open-semantic-feed",
			name: "Open Semantic Feed",
			callback: () => {
				void this.activateView();
			},
		});
	}

	onunload(): void {
		this.app.workspace.detachLeavesOfType(SEMANTIC_FEED_VIEW);
	}

	private async activateView(): Promise<void> {
		this.app.workspace.detachLeavesOfType(SEMANTIC_FEED_VIEW);

		const rightLeaf = this.app.workspace.getRightLeaf(false);
		if (!rightLeaf) {
			return;
		}

		await rightLeaf.setViewState({
			type: SEMANTIC_FEED_VIEW,
			active: true,
		});

		this.app.workspace.revealLeaf(rightLeaf);
	}
}
