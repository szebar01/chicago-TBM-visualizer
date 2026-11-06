# Chicago Travel Model Map - Sarah Zebar

## Description

The Chicago Metropolitan Agency for Planning maintains a travel model that simulates
and forecasts vehicle, transit, and pedestrian movement throughout the Chicago region for use in emissions analysis. The model output has been public for many
years, but there is currently no way for the public to analyze and understand 
that data in an accessible manner. My goal is to create a visualizer, primarily
a map, that will allow users to see trends over the course of a day by trip purpose and by vehicle type. For the purpose of this project, I will focus on just roads 
and road-based vehicles. 

## Technical Plan re: Option A/B/C/D

Since the analysis is spatial, I will be pursuing Option C. 

Potential JS libraries: 
- MapLibreGL library
- Mapbox (https://docs.mapbox.com/mapbox-gl-js/example/data-driven-lines/)
- Deck.gl (https://deck.gl/examples/geojson-layer-paths)
- D3 (https://www.d3indepth.com/geographic/)

## Mockup
![alt text](<Screenshot 2026-11-06 at 3.01.59 PM.png>)


## Data Sources

### Data Source 1: Travel Demand Model Data (c26q2)

URL: {https://datahub.cmap.illinois.gov/documents/a7c835db805e4b54852120fd90aca80a/explore}.


There are many data files included in the travel model output packages. I
will mainly being using the subzone-level dataset and the adjacency matrices for
each trip type and vehicle type.

Subzones are small geographic units, usually about a block, for which trip 
productions (outgoing trips) and attractions (incoming trips) are modeled. I'll 
probably restrict the area to just Cook county, so the actual counts for all the datasets below will likely be lower than what's stated.

- Subzone dataset: 17,419 rows x 37 columns
- Adjacency Matrices (~12): 3,649 x 3,649
- Road network shapefiles

## Questions

1. When I was looking for Javascript libraries, I saw a lot of options for the 
React framework. Is that something we'll be talking about/is it a worthy 
endeavor to try and learn for the purposes of this project?
2. Similar to above, I saw some Typescript libraries. Is that worth looking into? 
3. Can we use Python Flask?