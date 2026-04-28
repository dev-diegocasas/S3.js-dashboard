import { useEffect, useRef } from "react";
import * as d3 from "d3";

export default function RegionDonutChart({ data, activeRegion }) {
  const svgRef = useRef();

  useEffect(() => {
    if (!data || !Array.isArray(data) || data.length === 0) {
      return;
    }

    d3.select("body .tooltip").remove();

    const tooltip = d3.select("body").append("div").attr("class", "tooltip");

    const width = 700;
    const height = 500;
    const radius = Math.min(width, height) / 2;

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();
    svg.attr("viewBox", `0 0 ${width} ${height}`).attr("preserveAspectRatio", "xMidYMid meet");

    const g = svg
      .append("g")
      .attr("transform", `translate(${width / 2},${height / 2})`);

    const pieData = d3.pie().value((d) => d.value).sort(null)(data);
    const color = d3.scaleOrdinal(d3.schemeTableau10).domain(data.map((d) => d.region));
    const arc = d3.arc().innerRadius(radius * 0.55).outerRadius(radius * 0.9).cornerRadius(8);
    const labelArc = d3.arc().innerRadius(radius * 0.95).outerRadius(radius * 0.95);

    const slices = g.selectAll("path").data(pieData).join("path");
    slices
      .attr("d", arc)
      .attr("fill", (d) => color(d.data.region))
      .attr("fill-opacity", (d) => (activeRegion !== "All" && d.data.region !== activeRegion ? 0.45 : 0.95))
      .attr("stroke", (d) => (activeRegion !== "All" && d.data.region === activeRegion ? "#1f3a93" : "#fff"))
      .attr("stroke-width", (d) => (activeRegion !== "All" && d.data.region === activeRegion ? 3 : 2))
      .style("cursor", "pointer")
      .on("mouseover", function(event, d) {
        d3.select(this).transition().duration(200).attr("transform", "scale(1.05)");
        tooltip.style("visibility", "visible")
          .html(`<strong>${d.data.region}</strong><br>GDP: $${d.data.value.toLocaleString()}B`);
      })
      .on("mousemove", function(event) {
        tooltip.style("top", (event.pageY - 10) + "px")
          .style("left", (event.pageX + 10) + "px");
      })
      .on("mouseout", function() {
        d3.select(this).transition().duration(200).attr("transform", "scale(1)");
        tooltip.style("visibility", "hidden");
      });

    g.selectAll("text.label")
      .data(pieData)
      .join("text")
      .attr("class", "label")
      .attr("transform", (d) => `translate(${labelArc.centroid(d)})`)
      .attr("text-anchor", "middle")
      .attr("dy", "0.35em")
      .attr("fill", "#2c3e50")
      .attr("font-size", "12px")
      .text((d) => d.data.region);

    g.append("text")
      .attr("text-anchor", "middle")
      .attr("dy", "0.35em")
      .attr("font-size", "16px")
      .attr("font-weight", "700")
      .text(activeRegion === "All" ? "GDP por región" : `${activeRegion} vs Resto`);
  }, [data, activeRegion]);

  return (
    <svg
      ref={svgRef}
      style={{
        width: "100%",
        height: "auto",
        minHeight: "420px",
      }}
    />
  );
}
