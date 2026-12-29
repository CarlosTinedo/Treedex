from dash import html
from .data_manager import data_manager_layout

"""Plot and Data Manager workspaces for the dashboard panel."""


def create_home_panel():
    """Initial empty state from which users can add a plot."""
    return html.Div(
        html.Button(
            [
                html.Span("+", className="add-plot-card__icon", **{"aria-hidden": "true"}),
                html.Span("Add plot", className="add-plot-card__label"),
            ],
            id="add-plot-btn",
            className="add-plot-card",
            type="button",
            title="Open plot controls",
        ),
        className="dashboard-empty-state",
    )


def dashboard_layout():
    """Create the responsive dashboard panel layout."""

    return html.Div(
        children=[
            data_manager_layout(),
            html.Div([
                html.Div([
                    html.Button("+", id="toggle-plots-sidebar", n_clicks=0,
                                className="plots-sidebar-toggle", title="Show or hide plot manager", **{"aria-label": "Manage plots"}),
                    html.Div(id="main-plot-area", children=[create_home_panel()], className="main-plot-area"),
                ], className="plots-workspace"),
                html.Aside([
                    html.Div([html.Strong("Manage plots"), html.Button("×", id="close-plots-sidebar", n_clicks=0,
                        className="plots-sidebar-close")], className="plots-sidebar-heading"),
                    html.Div(id="plots-sidebar-list", className="plots-sidebar-list"),
                    html.Button("+ Add plot", id="sidebar-add-plot", n_clicks=0, className="plots-sidebar-add"),
                ], id="plots-sidebar", className="plots-sidebar is-closed"),
            ], id="plots-layout", className="plots-layout"),
        ],
        className="dashboard-panel",
    )
