# Chicago Travel Model

Sarah Zebar

## Goal

My current goal is to allow users to visualize traffic forecast patterns by vehicle type, as determined by the quarterly Trip-Based Model forecasts produced by the Chicago Metropolitan Agency for Planning. Initially, I wasn't sure if I wanted to show trends over time because I was concerned it would involve too much data and take too long to load, but I tried it out and I think the latency is acceptable. I want to add some additional charts (mainly line graphs) that show total vehicle volume forecasts by year, and ideally get them to animate through time. 

## Data Challenges

At the start, I thought the data wrangling would be the heaviest lift, but it actually turned out to be quite straightforward. All I had to do was export the data as GeoJSON, which the MapLibre library has native support for. I think I'm at the limit of the amount of data I can use without significant lag in the interaction and animation. 

## Walk Through

On page load, a road map of Chicago is shown, where each road link is colored by the modeled vehicle volumne in a given day (I need to do more research on what the assumptions are here). It defaults to all vehicle types and the base year, 2019. Then, the user can either select a new vehicle type or leave the defaults as-is and press play. This will start playing the year slider from 2019 and show the forecasted volumes for the selected vehicle type out to 2050. The user can also pause the animation and move the slider manually. I also included a checkbox "Show change from 2019" which, as the name suggests, show the percentage change for each year from 2019. Road links can be clicked for the actual modeled vehicle counts (per lane) by year. 

## Questions

1. Right now I have a red-blue color scheme for both raw counts and percentage change. I'm wondering if I should change the color schemes to distinguish the two, or if it's okay to keep just two colors. 
