import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import type { Location } from '../../types';

interface Props {
    location: Location;
    setLocation: (point: Location) => void;
}

export default function MapController({location, setLocation}: Props) {
    const node = useRef<HTMLDivElement>(null);
    const initial = useRef(location);
    const layer = useRef<L.TileLayer>();
    const view = useRef<{map:L.Map, marker:L.Marker}>();
    const [failed, setFailed] = useState(false);

    useEffect(() => {
        if (!node.current) return;
        const point: L.LatLngTuple = [initial.current.lat, initial.current.lon];
        const map = L.map(node.current, {scrollWheelZoom:false, minZoom:2, worldCopyJump:true})
            .setView(point, 10);
        layer.current = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
            maxZoom:19,
            attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>'
        }).on('tileerror', () => setFailed(true)).addTo(map);
        const marker = L.marker(point, {
            draggable:true, title:'Selected location',
            icon:L.divIcon({className:'climate-pin',iconSize:[26,26],iconAnchor:[13,13]})
        }).addTo(map);
        const select = (position:L.LatLng) => {
            const {lat,lng} = position.wrap();
            setLocation({lat,lon:lng,name:'Pinned location'});
        };
        map.on('click', e => select(e.latlng));
        marker.on('dragend', () => select(marker.getLatLng()));
        view.current = {map,marker};
        const observer = new ResizeObserver(() => map.invalidateSize());
        observer.observe(node.current);
        return () => {
            observer.disconnect();
            map.remove();
            view.current = undefined;
            layer.current = undefined;
        };
    }, [setLocation]);

    useEffect(() => {
        const point: L.LatLngTuple = [location.lat,location.lon];
        view.current?.marker.setLatLng(point);
        view.current?.map.panTo(point, {animate:false});
    }, [location]);

    return <section aria-label="Location map" className="bg-gray-800 p-3 rounded-lg">
        <p className="mb-2 text-sm text-gray-300">Click the map or drag the pin to choose a location.</p>
        <div ref={node} className="h-[320px] md:h-[400px] rounded-md z-0"/>
        {failed && <p role="alert" className="mt-2 text-amber-200">Some map tiles failed to load. Search or enter coordinates above.
            <button className="ml-2 underline" onClick={()=>{setFailed(false);layer.current?.redraw()}}>Retry map</button>
        </p>}
        <p aria-live="polite" className="text-sm text-center pt-3 text-gray-200">
            {location.name} ({location.lat.toFixed(4)}, {location.lon.toFixed(4)})
        </p>
    </section>;
}
