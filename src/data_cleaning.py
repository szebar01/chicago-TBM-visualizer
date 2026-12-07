"""
This script performs three functions necessary for app.js to run:
  1. Take in GeoJSONs of road links, spatial join to community areas based on
  road link centroid, and filter to only road links in a community area. 
    -> Outputs data/road_links_{year}_CA.geojson

  2. Generate ca_totals.json, which gives the total volumes by vehicle types 
  for each year for each community area.  

  3. Generate scale_max.json, which contains the largest value for total 
  vehicle volume per laneout of all mapped road links. 
  Just for the raw value road link color scale. 

Usage:  uv run python src/data_cleaning.py
"""

import json
from pathlib import Path

import geopandas as gpd

DATA_DIR = Path(__file__).resolve().parent.parent / "data"

YEARS = [2019, 2026, 2030, 2035, 2040, 2050]

# Average daily volume fields from the travel model 
VEHICLE_TYPES = [
    "@avauv",  # single-occupancy vehicles
    "@avh3v",  # high-occupancy vehicles (3+ people)
    "@avbqv",  # B-plate trucks
    "@avlqv",  # light trucks
    "@avmqv",  # medium trucks
    "@avhqv",  # heavy trucks
    "@vadt",   # all vehicles
]

# The map colors road links by all vehicles only
MAP_VEHICLE_TYPE = "@vadt"
PROJECTED_CRS = "EPSG:26971" # Chicago coordinate system


def road_links_path(year, ca_only=False):
    suffix = "_CA" if ca_only else ""
    return DATA_DIR / f"road_links_{year}{suffix}.geojson"


def assign_community_areas():
    """
    Match each road link with the community area it's in 
    and keep only links inside Chicago.
    Output to road_links_{year}_CA.geojson for all years. 
    """
    community_areas = gpd.read_file(DATA_DIR / "chicago_community_areas.geojson")
    ca_proj = community_areas.to_crs(PROJECTED_CRS)

    for year in YEARS:
        roads = gpd.read_file(road_links_path(year))

        road_centroids = roads.to_crs(PROJECTED_CRS)[["ID", "geometry"]].copy()
        road_centroids["geometry"] = road_centroids.geometry.centroid

        joined = gpd.sjoin(
            road_centroids,
            ca_proj[["community", "area_numbe", "geometry"]],
            how="left",
            predicate="within",
        )

        # Keep first match for couple duplicates (centroids on boundaries)
        joined = joined[~joined.index.duplicated(keep="first")]

        roads["community"] = joined["community"]
        roads["community_num"] = joined["area_numbe"]

        # Drop links outside all community areas
        roads_ca = roads[roads["community"].notna()].copy()

        out_path = road_links_path(year, ca_only=True)
        roads_ca.to_file(out_path, driver="GeoJSON")


def build_ca_totals():
    """
    Sum daily volume per community area by vehicle type and year.
    Output to ca_totals.json.  
    """
    ca_totals = {}

    for year in YEARS:
        gdf = gpd.read_file(road_links_path(year, ca_only=True))
        aggregated = gdf.groupby("community")[VEHICLE_TYPES].sum()

        for community, row in aggregated.iterrows():
            ca_totals.setdefault(community, {})[year] = {
                vt: int(round(row[vt])) for vt in VEHICLE_TYPES
            }

    # Sorted alphabetically for the dropdown
    ca_totals = dict(sorted(ca_totals.items()))

    out_path = DATA_DIR / "ca_totals.json"
    with open(out_path, "w") as f:
        json.dump(ca_totals, f)


def build_map_scale():
    """
    Calculate largest daily volume per lane across all years.
    Output to scale_max.json.
    """
    max_per_lane = 0.0

    for year in YEARS:
        gdf = gpd.read_file(road_links_path(year, ca_only=True))
        per_lane = gdf[MAP_VEHICLE_TYPE] / gdf["LANES"]
        max_per_lane = max(max_per_lane, float(per_lane.max()))

    out_path = DATA_DIR / "scale_max.json"
    with open(out_path, "w") as f:
        json.dump({"vadt_per_lane_max": round(max_per_lane, 1)}, f, indent=2)


def main():
    assign_community_areas()
    build_ca_totals()
    build_map_scale()


if __name__ == "__main__":
    main()
