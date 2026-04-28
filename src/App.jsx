import { useMemo, useState } from "react";
import ChordChart from "./components/ChordChart";
import SankeyChart from "./components/SankeyChart";
import TreemapChart from "./components/TreemapChart";
import ForceNetworkChart from "./components/ForceNetworkChart";
import BeeswarmChart from "./components/BeeswarmChart";
import RegionDonutChart from "./components/RegionDonutChart";
import PopulationBubbleChart from "./components/PopulationBubbleChart";
import EnergySunburstChart from "./components/EnergySunburstChart";
import TradeStackedAreaChart from "./components/TradeStackedAreaChart";
import GDPTrendLineChart from "./components/GDPTrendLineChart";
import { WD } from "./data/data";

const regionList = ["All", ...new Set(WD.countries.map((country) => country.region))];

export default function App() {
  const [selectedRegion, setSelectedRegion] = useState("All");

  const filteredCountries = useMemo(() => {
    return selectedRegion === "All"
      ? WD.countries
      : WD.countries.filter((country) => country.region === selectedRegion);
  }, [selectedRegion]);

  const regionGDP = useMemo(() => {
    const totals = WD.countries.reduce((acc, country) => {
      acc[country.region] = (acc[country.region] || 0) + country.gdp;
      return acc;
    }, {});
    return Object.entries(totals).map(([region, value]) => ({ region, value }));
  }, []);

  const filteredRegionGDP = useMemo(() => {
    if (selectedRegion === "All") {
      return regionGDP;
    }

    const total = regionGDP.reduce((sum, region) => sum + region.value, 0);
    const selectedValue = regionGDP.find((region) => region.region === selectedRegion)?.value || 0;

    return [
      { region: selectedRegion, value: selectedValue },
      { region: "Resto", value: Math.max(0, total - selectedValue) },
    ];
  }, [regionGDP, selectedRegion]);

  const filteredTradeMatrix = useMemo(() => {
    if (selectedRegion === "All") {
      return WD.tradeMatrix;
    }

    const regionCountries = new Set(
      WD.countries.filter((country) => country.region === selectedRegion).map((country) => country.name)
    );

    return WD.tradeMatrix.filter(
      (item) => regionCountries.has(item.source) || regionCountries.has(item.target)
    );
  }, [selectedRegion]);

  const filteredTreemap = useMemo(() => {
    if (selectedRegion === "All") {
      return WD.gdp;
    }

    return WD.gdp.children.find((region) => region.name === selectedRegion) || {
      name: selectedRegion,
      children: [],
    };
  }, [selectedRegion]);

  const filteredForceNetwork = useMemo(() => {
    if (selectedRegion === "All") {
      return WD.tradeNetwork;
    }

    const regionCountries = new Set(
      WD.countries.filter((country) => country.region === selectedRegion).map((country) => country.name)
    );

    const nodes = WD.tradeNetwork.nodes.filter((node) => regionCountries.has(node.id));
    const nodeIds = new Set(nodes.map((node) => node.id));

    const links = WD.tradeNetwork.links
      .map((link) => {
        const sourceId = typeof link.source === "number" ? WD.tradeNetwork.nodes[link.source]?.id : link.source;
        const targetId = typeof link.target === "number" ? WD.tradeNetwork.nodes[link.target]?.id : link.target;
        return { source: sourceId, target: targetId, value: link.value };
      })
      .filter((link) => nodeIds.has(link.source) && nodeIds.has(link.target));

    return { nodes, links };
  }, [selectedRegion]);

  const headerSubtitle =
    selectedRegion === "All"
      ? "Selecciona una región para explorar datos específicos y comparar tendencias globales."
      : `Contenido filtrado de la región ${selectedRegion}`;

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div>
          <h1>Global Data Intelligence Dashboard</h1>
          <p>{headerSubtitle}</p>
        </div>
        <div className="dashboard-tag">{selectedRegion === "All" ? "Vista global" : selectedRegion}</div>
      </header>

      <div className="dashboard-controls">
        <span className="filter-label">Filtrar por región:</span>
        {regionList.map((region) => (
          <button
            key={region}
            type="button"
            className={`filter-button ${selectedRegion === region ? "active" : ""}`}
            onClick={() => setSelectedRegion(region)}
          >
            {region}
          </button>
        ))}
      </div>

      <div className="dashboard-grid">
        <section className="card">
          <h2>Trade Routes (Chord Diagram)</h2>
          <div className="chart-container">
            <ChordChart data={filteredTradeMatrix} />
          </div>
        </section>

        <section className="card">
          <h2>Energy Flow (Sankey Diagram)</h2>
          <div className="chart-container">
            <SankeyChart data={WD.energy} />
          </div>
        </section>

        <section className="card wide">
          <h2>Global GDP Distribution (Treemap)</h2>
          <div className="chart-container">
            <TreemapChart data={filteredTreemap} />
          </div>
        </section>

        <section className="card">
          <h2>Countries by Population (Bubble Pack)</h2>
          <div className="chart-container">
            <PopulationBubbleChart data={filteredCountries} />
          </div>
        </section>

        <section className="card">
          <h2>GDP por región (Donut)</h2>
          <div className="chart-container">
            <RegionDonutChart data={filteredRegionGDP} activeRegion={selectedRegion} />
          </div>
        </section>

        <section className="card wide">
          <h2>Energía por ruta (Sunburst)</h2>
          <div className="chart-container">
            <EnergySunburstChart data={WD.energy} />
          </div>
        </section>

        <section className="card">
          <h2>Trade Network (Force Graph)</h2>
          <div className="chart-container">
            <ForceNetworkChart data={filteredForceNetwork} />
          </div>
        </section>

        <section className="card">
          <h2>Comercio por región (Stream Area)</h2>
          <div className="chart-container">
            <TradeStackedAreaChart tradeMatrix={filteredTradeMatrix} countries={WD.countries} selectedRegion={selectedRegion} />
          </div>
        </section>

        <section className="card wide">
          <h2>Crecimiento del PIB (Línea)</h2>
          <div className="chart-container">
            <GDPTrendLineChart data={WD.gdpGrowth} />
          </div>
        </section>

        <section className="card">
          <h2>Countries by GDP (Beeswarm Plot)</h2>
          <div className="chart-container">
            <BeeswarmChart data={filteredCountries} />
          </div>
        </section>
      </div>
    </div>
  );
}
