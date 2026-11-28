// Cached public series for offline demo and for when the live pull fails.
// Retrieved from the World Bank API on 28 November 2026. Not a forecast.
// Source: World Bank, World Development Indicators, country ZAF.
import type { Steep } from '../types'

export const WDI_RETRIEVED_ON = '28 November 2026'

export type WdiPoint = { year: number; value: number }

export type WdiEntry = {
  code: string
  name: string
  unit: '%' | 'index'
  steep: Steep
  note: string
  points: WdiPoint[]
}

export const WDI_CACHE: WdiEntry[] = [
  {
    code: "SL.UEM.TOTL.ZS",
    name: "Unemployment, total (% of total labor force) (modeled ILO estimate)",
    unit: "%",
    steep: "economic",
    note: "Modelled ILO estimate via the World Bank. Statistics South Africa publishes the official labour-force rate on a different definition. Use the official series before citing a rate in a real project.",
    points: [{"year": 2005, "value": 22.472}, {"year": 2006, "value": 22.304}, {"year": 2007, "value": 22.26}, {"year": 2008, "value": 22.407}, {"year": 2009, "value": 23.523}, {"year": 2010, "value": 24.683}, {"year": 2011, "value": 24.639}, {"year": 2012, "value": 24.727}, {"year": 2013, "value": 24.561}, {"year": 2014, "value": 24.89}, {"year": 2015, "value": 25.149}, {"year": 2016, "value": 26.536}, {"year": 2017, "value": 27.035}, {"year": 2018, "value": 26.906}, {"year": 2019, "value": 28.468}, {"year": 2020, "value": 29.217}, {"year": 2021, "value": 34.007}, {"year": 2022, "value": 33.268}, {"year": 2023, "value": 32.098}, {"year": 2024, "value": 32.279}, {"year": 2025, "value": 32.391}],
  },
  {
    code: "SL.UEM.1524.ZS",
    name: "Unemployment, youth total (% of total labor force ages 15-24) (modeled ILO estimate)",
    unit: "%",
    steep: "social",
    note: "Modelled ILO estimate for ages 15\u201324, via the World Bank. It is not the Statistics South Africa youth rate. Definitions differ, and the gap can be large.",
    points: [{"year": 2005, "value": 43.93}, {"year": 2006, "value": 43.868}, {"year": 2007, "value": 44.044}, {"year": 2008, "value": 44.577}, {"year": 2009, "value": 47.473}, {"year": 2010, "value": 50.451}, {"year": 2011, "value": 49.745}, {"year": 2012, "value": 51.322}, {"year": 2013, "value": 51.205}, {"year": 2014, "value": 51.194}, {"year": 2015, "value": 50.115}, {"year": 2016, "value": 53.452}, {"year": 2017, "value": 53.396}, {"year": 2018, "value": 53.634}, {"year": 2019, "value": 57.317}, {"year": 2020, "value": 59.607}, {"year": 2021, "value": 65.451}, {"year": 2022, "value": 61.676}, {"year": 2023, "value": 60.259}, {"year": 2024, "value": 60.248}, {"year": 2025, "value": 59.93}],
  },
  {
    code: "SI.POV.GINI",
    name: "Gini index",
    unit: "index",
    steep: "social",
    note: "Gini index as published by the World Bank. Higher means more unequal. The latest observation lags the current year. This is a measure of dispersion, not a verdict on a policy.",
    points: [{"year": 2005, "value": 65.0}, {"year": 2008, "value": 62.5}, {"year": 2010, "value": 60.9}, {"year": 2014, "value": 59.6}, {"year": 2022, "value": 54.1}],
  },
  {
    code: "NY.GDP.MKTP.KD.ZG",
    name: "GDP growth (annual %)",
    unit: "%",
    steep: "economic",
    note: "Annual growth of real GDP. A single year is a weak guide to a 2040 pathway. Read it beside the per-person figure.",
    points: [{"year": 2005, "value": 5.277}, {"year": 2006, "value": 5.604}, {"year": 2007, "value": 5.36}, {"year": 2008, "value": 3.191}, {"year": 2009, "value": -1.538}, {"year": 2010, "value": 3.04}, {"year": 2011, "value": 3.169}, {"year": 2012, "value": 2.396}, {"year": 2013, "value": 2.485}, {"year": 2014, "value": 1.414}, {"year": 2015, "value": 1.322}, {"year": 2016, "value": 0.665}, {"year": 2017, "value": 1.158}, {"year": 2018, "value": 1.557}, {"year": 2019, "value": 0.26}, {"year": 2020, "value": -6.169}, {"year": 2021, "value": 4.859}, {"year": 2022, "value": 2.058}, {"year": 2023, "value": 0.806}, {"year": 2024, "value": 0.535}, {"year": 2025, "value": 1.115}],
  },
  {
    code: "EG.ELC.ACCS.ZS",
    name: "Access to electricity (% of population)",
    unit: "%",
    steep: "economic",
    note: "Access to electricity is connection, not reliability. It does not measure load reduction, and a high access figure can sit beside an unreliable grid.",
    points: [{"year": 2005, "value": 80.8}, {"year": 2006, "value": 80.7}, {"year": 2007, "value": 82.0}, {"year": 2008, "value": 81.9}, {"year": 2009, "value": 82.6}, {"year": 2010, "value": 82.8}, {"year": 2011, "value": 83.6}, {"year": 2012, "value": 85.2}, {"year": 2013, "value": 85.2}, {"year": 2014, "value": 85.9}, {"year": 2015, "value": 85.3}, {"year": 2016, "value": 83.9}, {"year": 2017, "value": 84.4}, {"year": 2018, "value": 84.7}, {"year": 2019, "value": 85.0}, {"year": 2020, "value": 90.0}, {"year": 2021, "value": 89.3}, {"year": 2022, "value": 86.5}, {"year": 2023, "value": 87.7}, {"year": 2024, "value": 90.2}],
  },
  {
    code: "NY.GDP.PCAP.KD.ZG",
    name: "GDP per capita growth (annual %)",
    unit: "%",
    steep: "economic",
    note: "Annual growth of real GDP per person. It can be near zero while headline GDP is positive, when population growth absorbs the gain.",
    points: [{"year": 2005, "value": 4.216}, {"year": 2006, "value": 4.53}, {"year": 2007, "value": 4.255}, {"year": 2008, "value": 2.008}, {"year": 2009, "value": -2.707}, {"year": 2010, "value": 1.828}, {"year": 2011, "value": 1.901}, {"year": 2012, "value": 0.897}, {"year": 2013, "value": 0.806}, {"year": 2014, "value": -0.257}, {"year": 2015, "value": -0.694}, {"year": 2016, "value": -0.278}, {"year": 2017, "value": 0.499}, {"year": 2018, "value": -0.137}, {"year": 2019, "value": -1.38}, {"year": 2020, "value": -7.679}, {"year": 2021, "value": 3.256}, {"year": 2022, "value": 0.625}, {"year": 2023, "value": -0.524}, {"year": 2024, "value": -0.714}, {"year": 2025, "value": -0.041}],
  },
  {
    code: "SI.POV.NAHC",
    name: "Poverty headcount ratio at national poverty lines (% of population)",
    unit: "%",
    steep: "social",
    note: "Share of people below the national poverty line. The line is South Africa\u2019s own, so it is not the same thing as the international extreme-poverty line.",
    points: [{"year": 2005, "value": 57.5}, {"year": 2008, "value": 55.7}, {"year": 2010, "value": 45.8}, {"year": 2014, "value": 46.7}, {"year": 2022, "value": 37.9}],
  },
]
